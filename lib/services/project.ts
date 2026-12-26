import { TaskStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { appUrl, emailButton, escapeHtml, sendMail } from "@/lib/services/mail";
import { can, type Permission } from "@/lib/permissions";
import { ApiError, authorize, type User } from "@/lib/services/session";
import type { ProjectInput } from "@/lib/validation/project";

export const notDeleted = { deletedAt: null };

export function visibleTo(user: User) {
  authorize(user, "project:read");
  return { ...notDeleted, ...(!can(user, "project:read_all") && { members: { some: { userId: user.id, ...notDeleted } } }) };
}

export const canManageProject = (user: User, ownerId: string) => ownerId === user.id || can(user, "project:manage_all");

const personSelect = { id: true, name: true, email: true, image: true } as const;

export const log = (projectId: string, userId: string, action: string, description: string) =>
  prisma.activityLog.create({ data: { projectId, userId, action, description } });

async function findManageable(user: User, id: string, permission: Permission) {
  authorize(user, permission);
  return prisma.project.findFirst({
    where: { id, ...notDeleted, ...(!can(user, "project:manage_all") && { ownerId: user.id }) },
    select: { title: true },
  });
}

// Admin melihat semua project, Member hanya project yang diikutinya.
export async function getProjects(user: User) {
  const projects = await prisma.project.findMany({
    where: visibleTo(user),
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { name: true, email: true } },
      members: { where: notDeleted, orderBy: { createdAt: "asc" }, select: { user: { select: { id: true, name: true, email: true, image: true } } } },
      tasks: { where: notDeleted, select: { status: true } },
    },
  });

  return projects.map(({ tasks, owner, members, ...project }) => {
    const done = tasks.filter((task) => task.status === TaskStatus.DONE).length;
    return {
      id: project.id,
      title: project.title,
      description: project.description ?? "",
      createdAt: project.createdAt.toISOString(),
      isOwner: project.ownerId === user.id,
      canManage: canManageProject(user, project.ownerId),
      ownerName: owner.name ?? owner.email,
      members: members.map(({ user: member }) => ({ id: member.id, name: member.name ?? member.email, image: member.image })),
      taskCount: tasks.length,
      percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    };
  });
}

export type ProjectSummary = Awaited<ReturnType<typeof getProjects>>[number];

export async function createProject(user: User, data: ProjectInput) {
  authorize(user, "project:create");
  const project = await prisma.project.create({
    data: { ...data, ownerId: user.id, members: { create: { userId: user.id } } },
  });
  await log(project.id, user.id, "CREATE_PROJECT", `Membuat project ${project.title}`);
}

// false = project tidak ada atau user tidak berhak 
export async function updateProject(user: User, id: string, data: ProjectInput) {
  if (!(await findManageable(user, id, "project:update"))) return false;
  await prisma.project.update({ where: { id }, data });
  await log(id, user.id, "UPDATE_PROJECT", `Mengubah project ${data.title}`);
  return true;
}

// Soft delete, datanya disembunyikan, tidak benar-benar dibuang
export async function deleteProject(user: User, id: string) {
  const project = await findManageable(user, id, "project:delete");
  if (!project) return false;
  await prisma.project.update({ where: { id }, data: { deletedAt: new Date() } });
  await log(id, user.id, "DELETE_PROJECT", `Menghapus project ${project.title}`);
  return true;
}

export const taskInclude = {
  category: { select: { name: true } },
  assignee: { select: personSelect },
  attachments: { orderBy: { createdAt: "asc" }, select: { id: true, fileName: true, isResult: true } },
  _count: { select: { comments: { where: notDeleted } } },
} as const;

type TaskRow = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;

// Semua anggota project boleh mengelola task, jadi yang dibatasi hanya siapa yang bisa melihatnya
export function toTaskItem(task: TaskRow) {
  const dueDate = task.dueDate?.toISOString().slice(0, 10) ?? "";
  return {
    id: task.id,
    projectId: task.projectId,
    categoryId: task.categoryId,
    category: task.category.name,
    title: task.title,
    description: task.description ?? "",
    result: task.result ?? "",
    status: task.status,
    priority: task.priority,
    dueDate,
    late: task.status !== TaskStatus.DONE && !!dueDate && dueDate < new Date().toLocaleDateString("en-CA"),
    assigneeId: task.assigneeId ?? "",
    assigneeName: task.assignee ? (task.assignee.name ?? task.assignee.email) : "Belum ditentukan",
    assigneeImage: task.assignee?.image ?? null,
    fileCount: task.attachments.length,
    documents: task.attachments.filter((a) => !a.isResult).map((a) => ({ id: a.id, fileName: a.fileName })),
    commentCount: task._count.comments,
  };
}

export type TaskItem = ReturnType<typeof toTaskItem>;

export async function getProjectDetail(user: User, id: string) {
  const project = await prisma.project.findFirst({
    where: { id, ...visibleTo(user) },
    include: {
      owner: { select: personSelect },
      members: { where: notDeleted, orderBy: { createdAt: "asc" }, select: { user: { select: personSelect } } },
      categories: { where: notDeleted, orderBy: { createdAt: "asc" }, select: { id: true, name: true } },
      tasks: { where: notDeleted, include: taskInclude },
    },
  });
  if (!project) return null;

  const canManage = canManageProject(user, project.ownerId);
  const logs = canManage
    ? await prisma.activityLog.findMany({ where: { projectId: id }, orderBy: { createdAt: "desc" }, take: 5, include: { user: { select: personSelect } } })
    : [];

  const invitations = canManage
    ? await prisma.invitation.findMany({ where: { projectId: id }, orderBy: { createdAt: "asc" }, select: { id: true, email: true } })
    : [];

  return {
    invitations,
    id: project.id,
    title: project.title,
    description: project.description ?? "",
    createdAt: project.createdAt.toISOString(),
    ownerName: project.owner.name ?? project.owner.email,
    canManage,
    members: project.members.map(({ user: member }) => ({ id: member.id, name: member.name ?? member.email, email: member.email, image: member.image, isOwner: member.id === project.ownerId })),
    categories: project.categories,
    tasks: project.tasks.map(toTaskItem),
    logs: logs.map((l) => ({ id: l.id, userName: l.user.name ?? l.user.email, description: l.description, date: l.createdAt.toISOString() })),
  };
}

export type ProjectDetail = NonNullable<Awaited<ReturnType<typeof getProjectDetail>>>;

async function requireManageable(user: User, id: string, permission: Permission) {
  const project = await findManageable(user, id, permission);
  if (!project) throw new ApiError("Anda tidak berhak mengelola project ini");
}

export async function addMember(user: User, projectId: string, email: string) {
  await requireManageable(user, projectId, "project:manage_members");
  const target = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" }, ...notDeleted } });
  if (!target) return invite(user, projectId, email.toLowerCase());

  const key = { projectId_userId: { projectId, userId: target.id } };
  const existing = await prisma.projectMember.findUnique({ where: key });
  if (existing && !existing.deletedAt) throw new ApiError("Pengguna sudah menjadi anggota", 409);

  // Anggota yang pernah dikeluarkan diaktifkan lagi
  await prisma.projectMember.upsert({ where: key, create: { projectId, userId: target.id }, update: { deletedAt: null } });
  await log(projectId, user.id, "ADD_MEMBER", `Menambahkan ${target.name ?? target.email}`);
  // Alamat @example.com (akun demo) tidak punya kotak masuk
  if (target.email.endsWith("@example.com")) return "Anggota ditambahkan";
  const sent = await sendProjectMail(user, projectId, target.email, false);
  return sent ? "Anggota ditambahkan dan diberi tahu lewat email" : "Anggota ditambahkan, tetapi email gagal dikirim";
}

async function sendProjectMail(user: User, projectId: string, to: string, invited: boolean) {
  const [project, sender] = await Promise.all([
    prisma.project.findUniqueOrThrow({ where: { id: projectId }, select: { title: true } }),
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { name: true, email: true } }),
  ]);
  const by = sender.name ?? sender.email;
  const link = invited ? `${appUrl()}/login?email=${encodeURIComponent(to)}` : `${appUrl()}/projects/${projectId}`;
  const intro = invited ? "mengundang Anda ke project" : "menambahkan Anda ke project";
  const hint = invited ? "Masuk dengan Google atau GitHub memakai email ini. Atau klik Daftar, buat akun dengan email ini, lalu login." : "Masuk dengan akun Anda untuk membukanya.";

  return sendMail({
    to,
    subject: `${invited ? "Undangan bergabung ke" : "Anda ditambahkan ke"} ${project.title}`,
    text: `${by} ${intro} "${project.title}".\n${hint}\n${link}`,
    html: `<p><b>${escapeHtml(by)}</b> ${intro} <b>${escapeHtml(project.title)}</b>.</p>
<p>${hint}</p>
${emailButton(link, invited ? "Login dan bergabung" : "Buka project")}`,
  }).catch((error) => {
    console.error("Email project gagal:", error);
    return false;
  });
}

async function invite(user: User, projectId: string, email: string) {
  if (await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } })) throw new ApiError("Akun dengan email itu sudah dihapus", 409);

  await prisma.invitation.upsert({ where: { projectId_email: { projectId, email } }, create: { projectId, email, invitedBy: user.id }, update: { invitedBy: user.id } });
  await log(projectId, user.id, "INVITE_MEMBER", `Mengundang ${email}`);

  const sent = await sendProjectMail(user, projectId, email, true);
  return sent ? `Undangan dikirim ke ${email}` : "Undangan disimpan, tetapi email gagal dikirim";
}

export async function cancelInvitation(user: User, projectId: string, id: string) {
  await requireManageable(user, projectId, "project:manage_members");
  const { count } = await prisma.invitation.deleteMany({ where: { id, projectId } });
  if (!count) throw new ApiError("Undangan tidak ditemukan", 404);
}

export async function removeMember(user: User, projectId: string, memberId: string) {
  await requireManageable(user, projectId, "project:manage_members");
  const member = await prisma.projectMember.findFirst({ where: { projectId, userId: memberId, ...notDeleted }, include: { user: true, project: true } });
  if (!member) throw new ApiError("Anggota tidak ditemukan", 404);
  if (member.project.ownerId === memberId) throw new ApiError("Owner tidak bisa dikeluarkan", 400);

  await prisma.projectMember.update({ where: { id: member.id }, data: { deletedAt: new Date() } });
  await prisma.task.updateMany({ where: { projectId, assigneeId: memberId }, data: { assigneeId: null } });
  await log(projectId, user.id, "REMOVE_MEMBER", `Mengeluarkan ${member.user.name ?? member.user.email}`);
}

async function findCategory(user: User, projectId: string, id: string) {
  await requireManageable(user, projectId, "project:update");
  const category = await prisma.category.findFirst({ where: { id, projectId, ...notDeleted } });
  if (!category) throw new ApiError("Kategori tidak ditemukan", 404);
  return category;
}

export async function renameCategory(user: User, projectId: string, id: string, name: string) {
  await findCategory(user, projectId, id);
  await prisma.category.update({ where: { id }, data: { name } });
  await log(projectId, user.id, "UPDATE_CATEGORY", `Mengganti nama kategori menjadi ${name}`);
}

// Task di dalam kategori ikut disembunyikan
export async function deleteCategory(user: User, projectId: string, id: string) {
  const category = await findCategory(user, projectId, id);
  const deletedAt = new Date();
  await prisma.$transaction([
    prisma.task.updateMany({ where: { categoryId: id, ...notDeleted }, data: { deletedAt } }),
    prisma.category.update({ where: { id }, data: { deletedAt } }),
  ]);
  await log(projectId, user.id, "DELETE_CATEGORY", `Menghapus kategori ${category.name}`);
}

// Ringkasan untuk dashboard Admin
export async function getDashboard(user: User) {
  const [projects, tasks] = await Promise.all([
    getProjects(user),
    prisma.task.findMany({ where: { ...notDeleted, project: visibleTo(user) }, orderBy: { dueDate: "asc" }, include: taskInclude }),
  ]);
  const titles = new Map(projects.map((p) => [p.id, p.title]));
  return { projects, tasks: tasks.map((task) => ({ ...toTaskItem(task), projectTitle: titles.get(task.projectId) ?? "-" })) };
}
