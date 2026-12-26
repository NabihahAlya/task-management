import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { appUrl, emailButton, sendMail } from "@/lib/services/mail";
import type { RegisterInput } from "@/lib/validation/auth";

const SALT_ROUNDS = 10;
const RESET_TOKEN_MINUTES = 30;

const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);

export async function verifyCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, image: true, password: true, deletedAt: true },
  });

  const match = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user?.password || user.deletedAt || !match) return null;

  return { id: user.id, name: user.name, email: user.email, image: user.image };
}

export async function registerUser({ name, email, phone, password }: RegisterInput) {
  const memberRole = await prisma.role.findUnique({ where: { name: "MEMBER" }, select: { id: true } });

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: await bcrypt.hash(password, SALT_ROUNDS),
        roleId: memberRole?.id,
      },
      select: { id: true },
    });
    await acceptInvitations(user.id, email);
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return false;
    throw error;
  }
}

export async function getPasswordStamp(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true, deletedAt: true } });
  if (!user || user.deletedAt) return null;

  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET belum diisi");
  return createHmac("sha256", secret).update(`session:${user.password ?? ""}`).digest("base64url");
}

export async function assignMemberRole(userId: string) {
  const role = await prisma.role.findUnique({ where: { name: "MEMBER" }, select: { id: true } });
  await prisma.user.update({ where: { id: userId }, data: { roleId: role?.id } });
}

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

  const link = `${appUrl()}/reset-password?token=${token}`;
  await sendMail({
    to: email,
    subject: "Reset password TaskManagement",
    text: `Buka tautan berikut untuk membuat password baru (berlaku ${RESET_TOKEN_MINUTES} menit):\n${link}\n\nAbaikan email ini kalau Anda tidak memintanya.`,
    html: `<p>Klik tombol di bawah untuk membuat password baru. Tautan berlaku ${RESET_TOKEN_MINUTES} menit.</p>
${emailButton(link, "Buat password baru")}
<p>Abaikan email ini kalau Anda tidak memintanya.</p>`,
  });
}

export async function acceptInvitations(userId: string, email: string) {
  const invitations = await prisma.invitation.findMany({ where: { email: email.toLowerCase(), project: { deletedAt: null } } });
  for (const { id, projectId } of invitations) {
    await prisma.$transaction([
      prisma.projectMember.upsert({ where: { projectId_userId: { projectId, userId } }, create: { projectId, userId }, update: { deletedAt: null } }),
      prisma.activityLog.create({ data: { projectId, userId, action: "ADD_MEMBER", description: `${email} bergabung lewat undangan` } }),
      prisma.invitation.delete({ where: { id } }),
    ]);
  }
}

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

  const { count } = await prisma.user.updateMany({
    where: { id: userId, password: user.password },
    data: { password: await bcrypt.hash(newPassword, SALT_ROUNDS) },
  });
  return count === 1;
}
