import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/mock-data";

// Pengecekan login dan role. Hanya boleh dipakai di server.

/** User yang sedang login beserta role terbarunya dari database. Belum login = dilempar ke /login. */
export const requireUser = cache(async () => {
  // auth() memakai angka acak dan waktu, jadi baru dijalankan saat ada permintaan sungguhan
  await connection();
  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, name: true, email: true, image: true, role: { select: { name: true } } },
      })
    : null;
  if (!user) redirect("/login");

  const role: Role = user.role?.name === "ADMIN" ? "ADMIN" : "MEMBER";
  return { id: user.id, name: user.name ?? user.email, email: user.email, image: user.image, role };
});

/** Untuk halaman khusus Admin. Member dikembalikan ke dashboard. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}
