import { resetPassword } from "@/lib/services/auth";
import { resetPasswordSchema, validateBody } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const { data, response } = await validateBody(request, resetPasswordSchema);
  if (response) return response;

  try {
    const changed = await resetPassword(data.token, data.password);
    if (!changed) {
      return Response.json({ message: "Tautan reset tidak sah atau sudah kedaluwarsa" }, { status: 400 });
    }
  } catch (error) {
    console.error("Reset password gagal:", error);
    return Response.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }

  return Response.json({ message: "Password berhasil diganti, silakan login" });
}
