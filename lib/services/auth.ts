import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { RegisterInput } from "@/lib/validation/auth";

// Proses bisnis auth. Hanya boleh dipakai di server.

const SALT_ROUNDS = 10;
const RESET_TOKEN_MINUTES = 30;

// Dibandingkan saat email tidak ditemukan, supaya waktu responsnya tetap sama
const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);

/** Cek email + password. Mengembalikan data user, atau null jika salah. */
export async function verifyCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, image: true, password: true, deletedAt: true },
  });

  const match = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user?.password || user.deletedAt || !match) return null;

  return { id: user.id, name: user.name, email: user.email, image: user.image };
}

/** Simpan user baru dengan role MEMBER. Mengembalikan false jika email sudah terdaftar. */
export async function registerUser({ name, email, phone, password }: RegisterInput) {
  const memberRole = await prisma.role.findUnique({ where: { name: "MEMBER" }, select: { id: true } });

  try {
    await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: await bcrypt.hash(password, SALT_ROUNDS),
        roleId: memberRole?.id,
      },
      select: { id: true },
    });
    return true;
  } catch (error) {
    // P2002 = melanggar unique (email)
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return false;
    throw error;
  }
}

// Token reset: userId.kedaluwarsa.tandaTangan
// Hash password lama ikut ditandatangani, jadi token otomatis hangus setelah password diganti.
function sign(userId: string, expires: number, passwordHash: string | null) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET belum diisi");

  return createHmac("sha256", secret).update(`reset:${userId}.${expires}.${passwordHash ?? ""}`).digest("base64url");
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, password: true, deletedAt: true },
  });
  if (!user || user.deletedAt) return;

  const expires = Date.now() + RESET_TOKEN_MINUTES * 60_000;
  const token = `${user.id}.${expires}.${sign(user.id, expires, user.password)}`;

  // Alamat diambil dari env, bukan dari header request, agar tautan tidak bisa dipalsukan
  const baseUrl = process.env.AUTH_URL ?? "http://localhost:3000";
  await sendResetLink(email, `${baseUrl}/reset-password?token=${token}`);
}

// TODO: ganti dengan layanan email (mis. Resend atau Nodemailer)
async function sendResetLink(email: string, link: string) {
  if (process.env.NODE_ENV === "production") {
    console.warn("Layanan email belum diatur, tautan reset tidak terkirim");
    return;
  }
  console.log(`\n[DEV] Tautan reset password untuk ${email}:\n${link}\n`);
}

/** Ganti password memakai token. Mengembalikan false jika token tidak sah atau kedaluwarsa. */
export async function resetPassword(token: string, newPassword: string) {
  const [userId, expiresText, signature] = token.split(".");
  const expires = Number(expiresText);
  if (!userId || !signature || !(expires > Date.now())) return false;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true, deletedAt: true },
  });
  if (!user || user.deletedAt) return false;

  const expected = Buffer.from(sign(userId, expires, user.password));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;

  // Syarat password lama membuat token yang sama tidak bisa dipakai dua kali bersamaan
  const { count } = await prisma.user.updateMany({
    where: { id: userId, password: user.password },
    data: { password: await bcrypt.hash(newPassword, SALT_ROUNDS) },
  });
  return count === 1;
}
