import { requestPasswordReset } from "@/lib/services/auth";
import { forgotPasswordSchema, validateBody } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const { data, response } = await validateBody(request, forgotPasswordSchema);
  if (response) return response;

  try {
    await requestPasswordReset(data.email);
  } catch (error) {
    console.error("Lupa password gagal:", error);
    return Response.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }

  // Jawaban sama walaupun email tidak ada, supaya daftar email tidak bisa ditebak
  return Response.json({ message: "Jika email terdaftar, tautan reset password sudah dibuat" });
}
