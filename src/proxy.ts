import { NextResponse, type NextRequest } from "next/server";
import { readSessionToken, SESSION_COOKIE } from "@/lib/auth";

/** Pemeriksaan awal untuk /admin dan /kelola. Halaman dan aksi tetap memeriksa ulang sesi dan peran. */
export async function proxy(request: NextRequest) {
  const session = await readSessionToken(request.cookies.get(SESSION_COOKIE)?.value, Date.now());
  const path = request.nextUrl.pathname;
  if (path.startsWith("/admin")) {
    if (session?.role === "owner") return NextResponse.next();
    return NextResponse.redirect(new URL("/admin/masuk", request.url));
  }
  if (session) return NextResponse.next();
  return NextResponse.redirect(new URL("/kelola/masuk", request.url));
}

export const config = {
  matcher: ["/admin", "/admin/((?!masuk).*)", "/kelola", "/kelola/((?!masuk).*)"],
};
