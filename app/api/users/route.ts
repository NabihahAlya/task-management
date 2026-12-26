import { z } from "zod";
import { ROLE, withUser } from "@/lib/services/session";
import { deleteUser, setRole } from "@/lib/services/user";
import { validateBody } from "@/lib/validation/auth";

/** Role akun yang sedang login, untuk mendeteksi perubahan */
export const GET = () => withUser(async (user) => Response.json({ isAdmin: user.role === ROLE.ADMIN }));

/** Mengubah peran pengguna (khusus Admin) */
export const PATCH = (request: Request) =>
  withUser(async (user) => {
    const { data, response } = await validateBody(request, z.object({ id: z.string().min(1), isAdmin: z.boolean() }));
    if (response) return response;

    await setRole(user, data.id, data.isAdmin);
    return Response.json({ message: "Peran pengguna diperbarui" });
  });

/** ?id= menghapus pengguna (khusus Admin) */
export const DELETE = (request: Request) =>
  withUser(async (user) => {
    await deleteUser(user, new URL(request.url).searchParams.get("id") ?? "");
    return Response.json({ message: "Pengguna dihapus" });
  });
