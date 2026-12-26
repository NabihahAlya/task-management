import { after } from "next/server";
import { requestPasswordReset } from "@/lib/services/auth";
import { forgotPasswordSchema, validateBody } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const { data, response } = await validateBody(request, forgotPasswordSchema);
  if (response) return response;
  after(() => requestPasswordReset(data.email).catch((error) => console.error("Lupa password gagal:", error)));
  return Response.json({ message: "Jika email terdaftar, tautan reset password akan dikirim" });
}

