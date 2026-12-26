import { z } from "zod";
import { addMember, cancelInvitation, deleteCategory, deleteProject, removeMember, renameCategory, updateProject } from "@/lib/services/project";
import { ApiError, withUser } from "@/lib/services/session";
import { validateBody } from "@/lib/validation/auth";
import { projectSchema } from "@/lib/validation/project";

type Context = { params: Promise<{ id: string }> };

const memberSchema = z.object({ email: z.string().trim().pipe(z.email("Format email tidak valid")) });
const patchSchema = z.union([
  z.object({ categoryId: z.string().min(1), name: z.string().trim().min(1).max(50) }),
  projectSchema,
]);

const forbidden = () => new ApiError("Anda tidak berhak mengelola project ini");

/** Menambah atau mengundang anggota lewat email */
export const POST = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const { data, response } = await validateBody(request, memberSchema);
    if (response) return response;

    const message = await addMember(user, (await params).id, data.email);
    return Response.json({ message }, { status: 201 });
  });

/** Mengubah project, atau nama kategori jika ada categoryId */
export const PATCH = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const { data, response } = await validateBody(request, patchSchema);
    if (response) return response;
    const { id } = await params;

    if ("categoryId" in data) {
      await renameCategory(user, id, data.categoryId, data.name);
      return Response.json({ message: "Kategori diperbarui" });
    }
    if (!(await updateProject(user, id, data))) throw forbidden();
    return Response.json({ message: "Project diperbarui" });
  });

/** ?member= mengeluarkan anggota, ?category= menghapus kategori, tanpa keduanya menghapus project */
export const DELETE = (request: Request, { params }: Context) =>
  withUser(async (user) => {
    const { id } = await params;
    const query = new URL(request.url).searchParams;
    const member = query.get("member");
    const category = query.get("category");

    const invitation = query.get("invite");
    if (invitation) {
      await cancelInvitation(user, id, invitation);
      return Response.json({ message: "Undangan dibatalkan" });
    }
    if (member) {
      await removeMember(user, id, member);
      return Response.json({ message: "Anggota dikeluarkan" });
    }
    if (category) {
      await deleteCategory(user, id, category);
      return Response.json({ message: "Kategori dihapus" });
    }
    if (!(await deleteProject(user, id))) throw forbidden();
    return Response.json({ message: "Project dihapus" });
  });
