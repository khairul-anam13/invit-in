/**
 * Sesi: cookie berisi peran, id undangan (untuk klien), waktu kedaluwarsa, dan tanda tangan HMAC.
 * Memakai Web Crypto supaya bisa dipanggil dari proxy maupun server.
 */
export const SESSION_COOKIE = "undangan_sesi";
export const SESSION_DAYS = 30;

export type Session = { role: "owner" } | { role: "client"; invitationId: number };

function secret(): string {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

async function hmac(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(session: Session, nowMs: number): Promise<string> {
  const exp = nowMs + SESSION_DAYS * 86400_000;
  const body = session.role === "owner" ? `owner.0.${exp}` : `client.${session.invitationId}.${exp}`;
  return `${body}.${await hmac(body)}`;
}

export async function readSessionToken(token: string | undefined, nowMs: number): Promise<Session | null> {
  if (!token || !secret()) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [role, id, exp, sig] = parts;
  if (Number(exp) < nowMs) return null;
  if (!safeEqual(sig, await hmac(`${role}.${id}.${exp}`))) return null;
  if (role === "owner") return { role: "owner" };
  if (role === "client" && Number(id) > 0) return { role: "client", invitationId: Number(id) };
  return null;
}

export function checkOwnerPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(input, expected);
}
