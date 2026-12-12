import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { normalizePhone } from "./phone";

export type Attendance = "hadir" | "tidak";

export type Guest = {
  id: number;
  invitationId: number;
  slug: string;
  name: string;
  phone: string | null;
  grp: string | null;
  createdAt: string;
  sentAt: string | null;
  sentVia: string | null;
  openedAt: string | null;
  attendance: Attendance | null;
  pax: number | null;
  respondedAt: string | null;
};

type Row = Record<string, unknown>;

function toGuest(r: Row): Guest {
  return {
    id: Number(r.id),
    invitationId: Number(r.invitation_id),
    slug: String(r.slug),
    name: String(r.name),
    phone: (r.phone as string | null) ?? null,
    grp: (r.grp as string | null) ?? null,
    createdAt: String(r.created_at),
    sentAt: (r.sent_at as string | null) ?? null,
    sentVia: (r.sent_via as string | null) ?? null,
    openedAt: (r.opened_at as string | null) ?? null,
    attendance: (r.attendance as Attendance | null) ?? null,
    pax: r.pax == null ? null : Number(r.pax),
    respondedAt: (r.responded_at as string | null) ?? null,
  };
}


function slugify(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "");
  const suffix = randomBytes(3).toString("base64url").toLowerCase().replace(/[^a-z0-9]/g, "x");
  return `${base || "tamu"}-${suffix.slice(0, 4)}`;
}

export async function listGuests(inv: number): Promise<Guest[]> {
  const c = await db();
  const rs = await c.execute({
    sql: "SELECT * FROM guests WHERE invitation_id = ? ORDER BY created_at DESC, id DESC",
    args: [inv],
  });
  return rs.rows.map((r) => toGuest(r as Row));
}

export async function getGuestBySlug(inv: number, slug: string): Promise<Guest | null> {
  const c = await db();
  const rs = await c.execute({ sql: "SELECT * FROM guests WHERE invitation_id = ? AND slug = ?", args: [inv, slug] });
  return rs.rows[0] ? toGuest(rs.rows[0] as Row) : null;
}

export async function getGuest(inv: number, id: number): Promise<Guest | null> {
  const c = await db();
  const rs = await c.execute({ sql: "SELECT * FROM guests WHERE invitation_id = ? AND id = ?", args: [inv, id] });
  return rs.rows[0] ? toGuest(rs.rows[0] as Row) : null;
}

export type NewGuest = { name: string; phone?: string | null; grp?: string | null };

export async function addGuests(inv: number, items: NewGuest[]): Promise<number> {
  const clean = items
    .map((g) => ({
      name: g.name.trim().replace(/\s+/g, " "),
      phone: normalizePhone(g.phone),
      grp: g.grp?.trim() || null,
    }))
    .filter((g) => g.name.length > 0);
  if (clean.length === 0) return 0;
  const c = await db();
  const now = new Date().toISOString();
  await c.batch(
    clean.map((g) => ({
      sql: "INSERT INTO guests (invitation_id, slug, name, phone, grp, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      args: [inv, slugify(g.name), g.name, g.phone, g.grp, now],
    })),
    "write",
  );
  return clean.length;
}

export async function updateGuest(inv: number, id: number, data: NewGuest): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE guests SET name = ?, phone = ?, grp = ? WHERE id = ? AND invitation_id = ?",
    args: [data.name.trim(), normalizePhone(data.phone), data.grp?.trim() || null, id, inv],
  });
}

export async function deleteGuests(inv: number, ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  const c = await db();
  await c.batch(
    ids.map((id) => ({ sql: "DELETE FROM guests WHERE id = ? AND invitation_id = ?", args: [id, inv] })),
    "write",
  );
}

export async function markSent(inv: number, id: number, via: "manual" | "otomatis"): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE guests SET sent_at = ?, sent_via = ? WHERE id = ? AND invitation_id = ?",
    args: [new Date().toISOString(), via, id, inv],
  });
}

export async function unmarkSent(inv: number, id: number): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE guests SET sent_at = NULL, sent_via = NULL WHERE id = ? AND invitation_id = ?",
    args: [id, inv],
  });
}

export async function markOpened(inv: number, slug: string): Promise<void> {
  const c = await db();
  await c.execute({
    sql: "UPDATE guests SET opened_at = ? WHERE invitation_id = ? AND slug = ? AND opened_at IS NULL",
    args: [new Date().toISOString(), inv, slug],
  });
}

export async function recordResponse(id: number, attendance: Attendance, pax: number | null) {
  const c = await db();
  await c.execute({
    sql: "UPDATE guests SET attendance = ?, pax = ?, responded_at = ? WHERE id = ?",
    args: [attendance, pax, new Date().toISOString(), id],
  });
}
