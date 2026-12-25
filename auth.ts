import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import { verifyCredentials } from "@/lib/services/auth"
import { loginSchema } from "@/lib/validation/auth"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google,
    GitHub,
    Credentials({
      credentials: { email: {}, password: {} },
      // Divalidasi lagi karena /api/auth/callback/credentials bisa dipanggil langsung
      async authorize(credentials) {
        const result = loginSchema.safeParse(credentials)
        if (!result.success) return null
        return verifyCredentials(result.data.email, result.data.password)
      },
    }),
  ],
})
