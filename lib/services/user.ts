import { prisma } from "@/lib/prisma";
import { notDeleted } from "@/lib/services/project";
import { ApiError, ROLE } from "@/lib/services/session";

// Data untuk halaman khusus Admin. Hanya boleh dipakai di server.

export async function getUsers() {
  const users = await prisma.user.findMany({ where: notDeleted, orderBy: { createdAt: "asc" }, include: { role: true } });
  // Hanya kolom yang ditampilkan. Password tidak ikut ke browser.
  return users.map((u) => ({ id: u.id, name: u.name ?? u.email, email: u.email, image: u.image, isAdmin: u.role?.name === ROLE.ADMIN }));
}

export type UserRow = Awaited<ReturnType<typeof getUsers>>[number];

export async function setRole(admin: { id: string; role: string }, userId: string, isAdmin: boolean) {
  if (admin.role !== ROLE.ADMIN) throw new ApiError("Khusus Admin");
  // Mencegah Admin mencabut perannya sendiri
  if (admin.id === userId) throw new ApiError("Tidak bisa mengubah peran akun sendiri", 400);

  const role = await prisma.role.findUniqueOrThrow({ where: { name: isAdmin ? ROLE.ADMIN : ROLE.MEMBER } });
  const { count } = await prisma.user.updateMany({ where: { id: userId, ...notDeleted }, data: { roleId: role.id } });
  if (!count) throw new ApiError("Pengguna tidak ditemukan", 404);
}

export async function getLogs() {
  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    include: { user: { select: { name: true, email: true } }, project: { select: { title: true } } },
  });
  return logs.map((l) => ({ id: l.id, date: l.createdAt.toISOString(), userName: l.user.name ?? l.user.email, project: l.project.title, action: l.action, description: l.description }));
}

export type LogRow = Awaited<ReturnType<typeof getLogs>>[number];

//Soft delete: akun tidak bisa login lagi, riwayatnya tetap ada
export async function deleteUser(admin: { id: string; role: string }, userId: string) {
  if (admin.role !== ROLE.ADMIN) throw new ApiError("Khusus Admin");
  if (admin.id === userId) throw new ApiError("Tidak bisa menghapus akun sendiri", 400);

  const deletedAt = new Date();
  const { count } = await prisma.user.updateMany({ where: { id: userId, ...notDeleted }, data: { deletedAt } });
  if (!count) throw new ApiError("Pengguna tidak ditemukan", 404);

  await prisma.$transaction([
    prisma.projectMember.updateMany({ where: { userId, ...notDeleted }, data: { deletedAt } }),
    prisma.task.updateMany({ where: { assigneeId: userId }, data: { assigneeId: null } }),
  ]);
}
