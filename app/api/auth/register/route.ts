import { registerUser } from "@/lib/services/auth";
import { registerSchema, validateBody } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const { data, response } = await validateBody(request, registerSchema);
  if (response) return response;

  try {
    const created = await registerUser(data);
    if (!created) return Response.json({ message: "Email sudah terdaftar" }, { status: 409 });
  } catch (error) {
    console.error("Register gagal:", error);
    return Response.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }

  return Response.json({ message: "Akun berhasil dibuat, silakan login" }, { status: 201 });
}
