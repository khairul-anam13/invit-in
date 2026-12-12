import "server-only";
import { cookies } from "next/headers";
import { createSessionToken, SESSION_COOKIE, SESSION_DAYS, type Session } from "./auth";

/** Tulis cookie sesi. Sengaja di luar file "use server" supaya tidak bisa dipanggil dari peramban. */
export async function setSession(session: Session) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await createSessionToken(session, Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}
