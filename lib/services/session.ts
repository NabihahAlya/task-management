import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";


export const ROLE = { ADMIN: "ADMIN", MEMBER: "MEMBER" } as const;
export type Role = keyof typeof ROLE;

export const getUser = cache(async () => {
  await connection();
  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, name: true, email: true, image: true, role: { select: { name: true } } },
      })
    : null;
  if (!user) return null;

  const role: Role = user.role?.name === ROLE.ADMIN ? ROLE.ADMIN : ROLE.MEMBER;
  return { id: user.id, name: user.name ?? user.email, email: user.email, image: user.image, role };
});


export async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== ROLE.ADMIN) redirect("/dashboard");
  return user;
}

// Error yang pesannya boleh dikirim ke browser
export class ApiError extends Error {
  constructor(message: string, public status = 403) {
    super(message);
  }
}

type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

// Pembungkus route API, wajib login, lalu error diubah menjadi balasan JSON
export async function withUser(run: (user: SessionUser) => Promise<Response>) {
  const user = await getUser();
  if (!user) return Response.json({ message: "Silakan login dulu" }, { status: 401 });
  try {
    return await run(user);
  } catch (error) {
    if (error instanceof ApiError) return Response.json({ message: error.message }, { status: error.status });
    console.error("API gagal:", error);
    return Response.json({ message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}
