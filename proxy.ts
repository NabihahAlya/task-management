import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = /^(__Secure-)?authjs\.session-token(\.\d+)?$/;

// Hanya pengecekan awal. Sesi dan role tetap diperiksa di lib/services/session.ts
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.getAll().some(({ name }) => SESSION_COOKIE.test(name));
  return hasSession ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/tasks/:path*", "/users/:path*", "/logs/:path*"],
};
