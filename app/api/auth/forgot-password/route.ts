import { after } from "next/server";
import { requestPasswordReset } from "@/lib/services/auth";
import { forgotPasswordSchema, validateBody } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const { data, response } = await validateBody(request, forgotPasswordSchema);
  if (response) return response;

  // Email dikirim setelah respons, jadi lama jawabannya tidak membocorkan email mana yang terdaftar
  after(() => requestPasswordReset(data.email).catch((error) => console.error("Lupa password gagal:", error)));

  // Jawaban sama walaupun email tidak ada, supaya daftar email tidak bisa ditebak
  return Response.json({ message: "Jika email terdaftar, tautan reset password akan dikirim" });
}
