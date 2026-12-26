import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import { prisma } from "@/lib/prisma"
import { acceptInvitations, assignMemberRole, getPasswordStamp, verifyCredentials } from "@/lib/services/auth"
import { loginSchema } from "@/lib/validation/auth"

const DAY = 24 * 60 * 60

declare module "next-auth" {
  interface User {
    rememberMe?: boolean
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Menyimpan user Google/GitHub ke tabel users dan accounts
  adapter: PrismaAdapter(prisma),
  // Wajib "jwt": login email + password tidak bisa memakai sesi database
  // maxAge = umur cookie paling lama; batas tiap login diatur di callback jwt
  session: { strategy: "jwt", maxAge: 30 * DAY },
  pages: { signIn: "/login", error: "/login" },
  events: {
    async createUser({ user }) {
      if (user.id) await assignMemberRole(user.id)
      if (user.id && user.email) await acceptInvitations(user.id, user.email)
    },
  },
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub
      return session
    },
    async jwt({ token, user }) {
      // `user` hanya ada saat login. "Ingat Saya" tidak dicentang = 1 hari, selain itu 30 hari
      if (user) token.expiresAt = Date.now() + (user.rememberMe === false ? 1 : 30) * DAY * 1000
      // null = sesi dihapus, pengguna harus login lagi
      if (typeof token.expiresAt === "number" && Date.now() > token.expiresAt) return null

      // Sesi berakhir jika password sudah diganti atau akunnya dihapus
      const stamp = token.sub ? await getPasswordStamp(token.sub) : null
      if (user) token.stamp = stamp
      if (stamp === null || token.stamp !== stamp) return null
      return token
    },
  },
  providers: [
    Google,
    GitHub,
    Credentials({
      credentials: { email: {}, password: {}, rememberMe: {} },
      async authorize(credentials) {
        // rememberMe tiba sebagai teks, jadi dibaca terpisah dari validasi
        const result = loginSchema.safeParse({ email: credentials.email, password: credentials.password })
        if (!result.success) return null
        const user = await verifyCredentials(result.data.email, result.data.password)
        return user && { ...user, rememberMe: String(credentials.rememberMe) === "true" }
      },
    }),
  ],
})

