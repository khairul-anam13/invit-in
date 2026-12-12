import "server-only";
import { cookies, headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { connection } from "next/server";
import { readSessionToken, SESSION_COOKIE, type Session } from "./auth";
import { getInvitationBySlug, type Invitation } from "./invitations";

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await connection();
  return readSessionToken(token, Date.now());
}

export async function requireOwner(): Promise<void> {
  const s = await getSession();
  if (s?.role !== "owner") redirect("/admin/masuk");
}

export function canAccess(s: Session | null, inv: Invitation): boolean {
  return s?.role === "owner" || (s?.role === "client" && s.invitationId === inv.id);
}

/** Pemilik bisa membuka semua undangan; klien hanya undangannya sendiri. */
export async function requireInvitation(slug: string): Promise<{ inv: Invitation; session: Session }> {
  const session = await getSession();
  if (!session) redirect("/kelola/masuk");
  const inv = await getInvitationBySlug(slug);
  if (!inv) notFound();
  if (!canAccess(session, inv)) redirect("/kelola/masuk");
  return { inv, session };
}

/** Alamat dasar untuk link tamu: dari NEXT_PUBLIC_SITE_URL, atau dari host permintaan. */
export async function baseUrl(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.|192\.168\.|10\.)/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}
