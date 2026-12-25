import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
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

/** Sidik jari password untuk disimpan di sesi. null jika user sudah tidak ada atau dihapus. */
export async function getPasswordStamp(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true, deletedAt: true } });
  if (!user || user.deletedAt) return null;

  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET belum diisi");
  return createHmac("sha256", secret).update(`session:${user.password ?? ""}`).digest("base64url");
}

/** User baru dari Google/GitHub diberi role MEMBER, sama seperti pendaftaran biasa. */
export async function assignMemberRole(userId: string) {
  const role = await prisma.role.findUnique({ where: { name: "MEMBER" }, select: { id: true } });
  await prisma.user.update({ where: { id: userId }, data: { roleId: role?.id } });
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

// Kirim lewat SMTP Gmail. SMTP_PASS adalah App Password Google, bukan password Gmail biasa.
async function sendResetLink(email: string, link: string) {
  const user = process.env.SMTP_USER;
  // Google menampilkan App Password berspasi, jadi spasinya dibuang
  const pass = process.env.SMTP_PASS?.replace(/\s/g, "");

  if (!user || !pass) {
    if (process.env.NODE_ENV === "production") console.warn("SMTP_USER / SMTP_PASS belum diisi, email reset tidak terkirim");
    else console.log(`\n[DEV] Tautan reset password untuk ${email}:\n${link}\n`);
    return;
  }

  await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({
    from: `"TaskManagement" <${user}>`,
    to: email,
    subject: "Reset password TaskManagement",
    text: `Buka tautan berikut untuk membuat password baru (berlaku ${RESET_TOKEN_MINUTES} menit):\n${link}\n\nAbaikan email ini kalau Anda tidak memintanya.`,
    html: `<p>Klik tombol di bawah untuk membuat password baru. Tautan berlaku ${RESET_TOKEN_MINUTES} menit.</p>
<p><a href="${link}" style="display:inline-block;background:#f97316;color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:bold">Buat password baru</a></p>
<p>Abaikan email ini kalau Anda tidak memintanya.</p>`,
  });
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
