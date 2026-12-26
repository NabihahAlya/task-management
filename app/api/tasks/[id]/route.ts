import { z } from "zod";
import { addComment, deleteComment, deleteFile, deleteTask, downloadFile, editComment, renameFile, saveResult, setStatus, updateTask, uploadFile } from "@/lib/services/task";
import { ApiError, withUser } from "@/lib/services/session";
import { validateBody } from "@/lib/validation/auth";
import { statusLabel } from "@/lib/validation/project";

// Satu task beserta komentar dan lampirannya
type Context = { params: Promise<{ id: string }> };

const content = z.string().trim().min(1, "Komentar tidak boleh kosong").max(2000, "Komentar maksimal 2000 karakter");
const patchSchema = z.union([
  z.object({ status: z.enum(["TODO", "IN_PROGRESS", "DONE"]) }),
  z.object({ result: z.string().trim().max(5000, "Catatan maksimal 5000 karakter") }),
  z.object({ commentId: z.string().min(1), content }),
  z.object({ fileId: z.string().min(1), fileName: z.string().trim().min(1).max(200) }),
]);

const isForm = (request: Request) => request.headers.get("content-type")?.startsWith("multipart/form-data");

/** ?file= mengunduh lampiran */
export const GET = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const fileId = new URL(request.url).searchParams.get("file");
    if (!fileId) throw new ApiError("File tidak ditemukan", 404);

    const file = await downloadFile(user, (await params).id, fileId);
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  });

/** Form = unggah lampiran, JSON = komentar baru */
export const POST = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const { id } = await params;
    if (isForm(request)) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) throw new ApiError("Pilih file", 422);
      await uploadFile(user, id, file, form.get("isResult") === "true");
      return Response.json({ message: "Lampiran ditambahkan" }, { status: 201 });
    }

    const { data, response } = await validateBody(request, z.object({ content }));
    if (response) return response;
    await addComment(user, id, data.content);
    return Response.json({ message: "Komentar dikirim" }, { status: 201 });
  });

/** Form = ubah seluruh task, JSON = status, catatan hasil, komentar, atau nama file */
export const PATCH = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const { id } = await params;
    if (isForm(request)) {
      const form = await request.formData();
      const file = form.get("attachment");
      await updateTask(user, id, Object.fromEntries(form), file instanceof File && file.size > 0 ? file : undefined);
      return Response.json({ message: "Task diperbarui" });
    }

    const { data, response } = await validateBody(request, patchSchema);
    if (response) return response;

    if ("status" in data) {
      await setStatus(user, id, data.status);
      return Response.json({ message: `Status menjadi ${statusLabel[data.status]}` });
    }
    if ("result" in data) await saveResult(user, id, data.result);
    else if ("commentId" in data) await editComment(user, id, data.commentId, data.content);
    else await renameFile(user, id, data.fileId, data.fileName);
    return Response.json({ message: "Perubahan disimpan" });
  });

/** ?comment= atau ?file=, tanpa keduanya menghapus task */
export const DELETE = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const { id } = await params;
    const query = new URL(request.url).searchParams;
    const comment = query.get("comment");
    const file = query.get("file");

    if (comment) await deleteComment(user, id, comment);
    else if (file) await deleteFile(user, id, file);
    else await deleteTask(user, id);
    return Response.json({ message: comment ? "Komentar dihapus" : file ? "File dihapus" : "Task dihapus" });
  });
