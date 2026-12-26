import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { after } from "next/server";
import { formatDate } from "@/lib/format-date";
import { appUrl, emailButton, escapeHtml, sendMail } from "@/lib/services/mail";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/permissions";
import { canManageProject, log, notDeleted, taskInclude, toTaskItem, visibleTo } from "@/lib/services/project";
import { ApiError, authorize, type User } from "@/lib/services/session";
import { allowedStatuses, checkAttachment, statusLabel, taskSchema, type TaskInput, type TaskStatus } from "@/lib/validation/project";
import { getFieldErrors } from "@/lib/validation/auth";

// Logika task, komentar, dan lampiran. Hanya boleh dipakai di server.

// Di luar folder public, supaya file hanya bisa diambil lewat API yang mengecek hak akses
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Task yang boleh dilihat user ini. Tidak ada atau tidak berhak = error.
async function findTask(user: User, id: string) {
  authorize(user, "task:read");
  const task = await prisma.task.findFirst({ where: { id, ...notDeleted, project: visibleTo(user) }, include: taskInclude });
  if (!task) throw new ApiError("Task tidak ditemukan atau Anda tidak punya akses", 404);
  return { ...toTaskItem(task), assigned: task.assigneeId === user.id };
}

// Dokumen boleh diubah semua anggota. File hasil hanya oleh pengunggah, owner, atau Admin.
const canEditFile = (isOwner: boolean, userId: string, file: { isResult: boolean; uploadedBy: string }) =>
  !file.isResult || isOwner || file.uploadedBy === userId;

// Memberi tahu penanggung jawab lewat email, dikirim setelah respons supaya tidak memperlambat
function notifyAssignee(sender: User, assigneeId: string, task: { id: string; title: string; dueDate: Date | null }) {
  // Menugaskan diri sendiri tidak perlu email
  if (assigneeId === sender.id) return;

  after(async () => {
    const [to, from] = await Promise.all([assigneeId, sender.id].map((id) => prisma.user.findUniqueOrThrow({ where: { id }, select: { name: true, email: true } })));
    // Alamat @example.com (akun demo) tidak punya kotak masuk
    if (to.email.endsWith("@example.com")) return;

    const by = from.name ?? from.email;
    const due = task.dueDate ? formatDate(task.dueDate.toISOString()) : "tanpa deadline";
    const link = `${appUrl()}/tasks/${task.id}`;
    await sendMail({
      to: to.email,
      subject: `Tugas baru: ${task.title}`,
      text: `${by} memberi Anda tugas "${task.title}" (deadline: ${due}).\n${link}`,
      html: `<p><b>${escapeHtml(by)}</b> memberi Anda tugas <b>${escapeHtml(task.title)}</b>.</p>
<p>Deadline: ${due}</p>
${emailButton(link, "Buka tugas")}`,
    }).catch((error) => console.error("Email tugas gagal:", error));
  });
}

function requireAllowed(allowed: boolean) {
  if (!allowed) throw new ApiError("Anda tidak berhak melakukan ini");
}

export async function getTask(user: User, id: string) {
  authorize(user, "task:read");
  const task = await prisma.task.findFirst({
    where: { id, ...notDeleted, project: visibleTo(user) },
    include: {
      ...taskInclude,
      project: {
        select: {
          ownerId: true,
          title: true,
          owner: { select: { name: true, email: true } },
          members: { where: notDeleted, select: { user: { select: { id: true, name: true, email: true } } } },
          categories: { where: notDeleted, select: { id: true, name: true } },
        },
      },
      attachments: { orderBy: { createdAt: "asc" }, include: { uploader: { select: { name: true, email: true } } } },
      comments: { where: notDeleted, orderBy: { createdAt: "asc" }, include: { user: { select: { name: true, email: true, image: true } } } },
    },
  });
  if (!task) return null;

  const { project } = task;
  const isOwner = canManageProject(user, project.ownerId);
  return {
    ...toTaskItem(task),
    assigned: task.assigneeId === user.id,
    projectTitle: project.title,
    ownerName: project.owner.name ?? project.owner.email,
    members: project.members.map(({ user: member }) => ({ id: member.id, name: member.name ?? member.email })),
    categories: project.categories,
    files: task.attachments.map((a) => ({
      id: a.id,
      fileName: a.fileName,
      size: a.fileSize,
      isResult: a.isResult,
      uploaderName: a.uploader.name ?? a.uploader.email,
      canEdit: canEditFile(isOwner, user.id, a),
    })),
    comments: task.comments.map((c) => ({
      id: c.id,
      content: c.content,
      date: c.createdAt.toISOString(),
      userName: c.user.name ?? c.user.email,
      image: c.user.image,
      canEdit: c.userId === user.id,
      canDelete: c.userId === user.id || can(user, "comment:delete"),
    })),
  };
}

export type TaskDetail = NonNullable<Awaited<ReturnType<typeof getTask>>>;

// Validasi isi form task, termasuk penanggung jawab harus anggota project
async function parseTask(values: Record<string, unknown>, savedDueDate?: string): Promise<TaskInput> {
  const result = taskSchema(savedDueDate).safeParse(values);
  if (!result.success) throw new ApiError(Object.values(getFieldErrors(result.error))[0]![0], 422);

  const { projectId, assigneeId } = result.data;
  const member = await prisma.projectMember.findFirst({ where: { projectId, userId: assigneeId, ...notDeleted } });
  if (!member) throw new ApiError("Penanggung jawab harus anggota project", 422);
  return result.data;
}

// Kategori yang belum ada di project dibuat otomatis
async function categoryId(projectId: string, name: string) {
  const found = await prisma.category.findFirst({ where: { projectId, name: { equals: name, mode: "insensitive" }, ...notDeleted } });
  return (found ?? (await prisma.category.create({ data: { projectId, name } }))).id;
}

// isi awal file ikut dicek
async function readUpload(user: User, file: File) {
  authorize(user, "attachment:upload");
  const error = checkAttachment(file);
  if (error) throw new ApiError(error, 422);

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name).toLowerCase();
  const types: Record<string, [string, string]> = {
    ".pdf": ["25504446", "application/pdf"],
    ".png": ["89504e47", "image/png"],
    ".jpg": ["ffd8ff", "image/jpeg"],
    ".jpeg": ["ffd8ff", "image/jpeg"],
    ".docx": ["504b0304", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  };
  const [signature, mimeType] = types[ext];
  if (!bytes.toString("hex", 0, 4).startsWith(signature)) throw new ApiError("Isi file tidak sesuai dengan tipenya", 422);
  return { bytes, ext, mimeType };
}

async function storeFile(user: User, task: { id: string; projectId: string }, file: File, isResult: boolean) {
  const { bytes, ext, mimeType } = await readUpload(user, file);
  const filePath = randomUUID() + ext;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filePath), bytes);
  await prisma.attachment.create({ data: { taskId: task.id, uploadedBy: user.id, fileName: file.name, filePath, mimeType, fileSize: file.size, isResult } });
  await log(task.projectId, user.id, "UPLOAD_FILE", `Mengunggah ${file.name}`);
}

export async function createTask(user: User, values: Record<string, unknown>, file?: File) {
  authorize(user, "task:create");
  const project = await prisma.project.findFirst({ where: { id: String(values.projectId), ...visibleTo(user) } });
  requireAllowed(!!project);

  const { category, dueDate, status, ...data } = await parseTask({ ...values, status: "TODO" });
  if (file) await readUpload(user, file);
  const task = await prisma.task.create({
    data: { ...data, status, dueDate: new Date(dueDate), categoryId: await categoryId(data.projectId, category) },
  });
  await log(task.projectId, user.id, "CREATE_TASK", `Membuat task ${task.title}`);
  if (file) await storeFile(user, task, file, false);
  notifyAssignee(user, data.assigneeId, task);
}

export async function updateTask(user: User, id: string, values: Record<string, unknown>, file?: File) {
  authorize(user, "task:update");
  const task = await findTask(user, id);

  const { category, dueDate, status, ...data } = await parseTask({ ...values, projectId: task.projectId }, task.dueDate);
  if (status !== task.status) authorize(user, "task:update_status");
  if (!allowedStatuses(task.status).includes(status)) throw new ApiError("Status hanya bisa pindah satu langkah", 422);
  if (file) await readUpload(user, file);
  const updated = await prisma.task.update({
    where: { id },
    data: { ...data, status, dueDate: new Date(dueDate), categoryId: await categoryId(task.projectId, category) },
  });
  await log(task.projectId, user.id, "UPDATE_TASK", `Mengubah task ${data.title}`);
  if (file) await storeFile(user, task, file, false);
  if (data.assigneeId !== task.assigneeId) notifyAssignee(user, data.assigneeId, updated);
}

export async function deleteTask(user: User, id: string) {
  authorize(user, "task:delete");
  const task = await findTask(user, id);
  await prisma.task.update({ where: { id }, data: { deletedAt: new Date() } });
  await log(task.projectId, user.id, "DELETE_TASK", `Menghapus task ${task.title}`);
}

export async function setStatus(user: User, id: string, status: TaskStatus) {
  authorize(user, "task:update_status");
  const task = await findTask(user, id);
  if (!allowedStatuses(task.status).includes(status)) throw new ApiError("Status hanya bisa pindah satu langkah", 422);
  await prisma.task.update({ where: { id }, data: { status } });
  await log(task.projectId, user.id, "UPDATE_STATUS", `${task.title} menjadi ${statusLabel[status]}`);
}

export async function saveResult(user: User, id: string, result: string) {
  authorize(user, "task:update");
  const task = await findTask(user, id);
  requireAllowed(task.assigned);
  await prisma.task.update({ where: { id }, data: { result: result || null } });
  await log(task.projectId, user.id, "UPDATE_RESULT", `Memperbarui catatan hasil ${task.title}`);
}

export async function addComment(user: User, taskId: string, content: string) {
  authorize(user, "comment:create");
  await findTask(user, taskId);
  await prisma.comment.create({ data: { taskId, userId: user.id, content } });
}

export async function editComment(user: User, taskId: string, id: string, content: string) {
  authorize(user, "comment:create");
  await findTask(user, taskId);
  const { count } = await prisma.comment.updateMany({ where: { id, taskId, userId: user.id, ...notDeleted }, data: { content } });
  requireAllowed(count > 0);
}

export async function deleteComment(user: User, taskId: string, id: string) {
  await findTask(user, taskId);
  const own = can(user, "comment:delete") ? {} : { userId: user.id };
  const { count } = await prisma.comment.updateMany({ where: { id, taskId, ...own, ...notDeleted }, data: { deletedAt: new Date() } });
  requireAllowed(count > 0);
}

// Dokumen diunggah anggota project, hasil pekerjaan hanya oleh penanggung jawab
export async function uploadFile(user: User, taskId: string, file: File, isResult: boolean) {
  const task = await findTask(user, taskId);
  requireAllowed(!isResult || task.assigned);
  await storeFile(user, task, file, isResult);
}

async function findFile(user: User, taskId: string, id: string) {
  const task = await findTask(user, taskId);
  const file = await prisma.attachment.findFirst({ where: { id, taskId } });
  if (!file) throw new ApiError("File tidak ditemukan", 404);
  const project = await prisma.project.findUniqueOrThrow({ where: { id: task.projectId }, select: { ownerId: true } });
  const canEdit = canEditFile(canManageProject(user, project.ownerId), user.id, file);
  return { task, file, canEdit };
}

// Semua anggota project boleh mengunduh
export async function downloadFile(user: User, taskId: string, id: string) {
  authorize(user, "attachment:download");
  const { file } = await findFile(user, taskId, id);
  const bytes = await readFile(path.join(UPLOAD_DIR, file.filePath)).catch(() => {
    throw new ApiError("File tidak ada di server", 404);
  });
  return { bytes, fileName: file.fileName, mimeType: file.mimeType };
}

export async function renameFile(user: User, taskId: string, id: string, fileName: string) {
  authorize(user, "attachment:upload");
  const { file, canEdit } = await findFile(user, taskId, id);
  requireAllowed(canEdit);
  const extension = path.extname(file.fileName).toLowerCase();
  if (path.extname(fileName).toLowerCase() !== extension) throw new ApiError(`Nama file harus berakhiran ${extension}`, 422);
  await prisma.attachment.update({ where: { id }, data: { fileName } });
}

export async function deleteFile(user: User, taskId: string, id: string) {
  authorize(user, "attachment:upload");
  const { task, file, canEdit } = await findFile(user, taskId, id);
  requireAllowed(canEdit);
  await prisma.attachment.delete({ where: { id } });
  await unlink(path.join(UPLOAD_DIR, file.filePath)).catch(() => {});
  await log(task.projectId, user.id, "DELETE_FILE", `Menghapus file ${file.fileName}`);
}
