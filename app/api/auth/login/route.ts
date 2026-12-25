import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { loginSchema, validateBody } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const { data, response } = await validateBody(request, loginSchema);
  if (response) return response;

  try {
    // Auth.js memanggil authorize() lalu memasang cookie sesi
    await signIn("credentials", { email: data.email, password: data.password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return Response.json({ message: "Email atau password salah" }, { status: 401 });
    }
    console.error("Login gagal:", error);
    return Response.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }

  return Response.json({ message: "Login berhasil" });
}
