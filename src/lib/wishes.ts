import "server-only";
import { db } from "./db";
import type { Attendance } from "./guests";

export type Wish = {
  id: number;
  guestId: number | null;
  name: string;
  attendance: Attendance | null;
  pax: number | null;
  message: string | null;
  createdAt: string;
  hidden: boolean;
};

function toWish(r: Record<string, unknown>): Wish {
  return {
    id: Number(r.id),
    guestId: r.guest_id == null ? null : Number(r.guest_id),
    name: String(r.name),
    attendance: (r.attendance as Attendance | null) ?? null,
    pax: r.pax == null ? null : Number(r.pax),
    message: (r.message as string | null) ?? null,
    createdAt: String(r.created_at),
    hidden: Number(r.hidden) === 1,
  };
}

export async function listWishes(inv: number, opts: { includeHidden?: boolean; limit?: number } = {}) {
  const c = await db();
  const rs = await c.execute({
    sql: `SELECT * FROM wishes WHERE invitation_id = ?
          ${opts.includeHidden ? "" : "AND hidden = 0 AND message IS NOT NULL AND message <> ''"}
          ORDER BY created_at DESC, id DESC LIMIT ?`,
    args: [inv, opts.limit ?? 200],
  });
  return rs.rows.map((r) => toWish(r as Record<string, unknown>));
}

export async function addWish(inv: number, w: {
  guestId: number | null;
  name: string;
  attendance: Attendance | null;
  pax: number | null;
  message: string | null;
}) {
  const c = await db();
  await c.execute({
    sql: "INSERT INTO wishes (invitation_id, guest_id, name, attendance, pax, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    args: [inv, w.guestId, w.name, w.attendance, w.pax, w.message, new Date().toISOString()],
  });
}

export async function setWishHidden(inv: number, id: number, hidden: boolean) {
  const c = await db();
  await c.execute({
    sql: "UPDATE wishes SET hidden = ? WHERE id = ? AND invitation_id = ?",
    args: [hidden ? 1 : 0, id, inv],
  });
}

export async function deleteWish(inv: number, id: number) {
  const c = await db();
  await c.execute({ sql: "DELETE FROM wishes WHERE id = ? AND invitation_id = ?", args: [id, inv] });
}

export async function countWishes(inv: number) {
  const c = await db();
  const rs = await c.execute({
    sql: "SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN attendance = 'hadir' THEN COALESCE(pax, 1) ELSE 0 END), 0) AS pax FROM wishes WHERE invitation_id = ?",
    args: [inv],
  });
  return { total: Number(rs.rows[0].n), hadirPax: Number(rs.rows[0].pax) };
}
