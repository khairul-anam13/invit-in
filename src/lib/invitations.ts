import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { normalizeKonten, type Konten } from "./konten";
import { normalizePhone } from "./phone";
import { DEFAULT_TEMPLATE } from "./message";

export type Status = "draf" | "aktif" | "nonaktif";

export type Invitation = {
  id: number;
  slug: string;
  theme: string;
  status: Status;
  clientName: string;
  clientPhone: string | null;
  hasPassword: boolean;
  price: number;
  paid: boolean;
  activeUntil: string | null;
  notes: string;
  content: Konten;
  waTemplate: string;
  createdAt: string;
  updatedAt: string;
};

type Row = Record<string, unknown>;

function toInvitation(r: Row): Invitation {
  let content: unknown = {};
  try {
    content = JSON.parse(String(r.content));
  } catch {
    /* konten rusak: pakai kosong */
  }
  return {
    id: Number(r.id),
    slug: String(r.slug),
    theme: String(r.theme),
    status: String(r.status) as Status,
    clientName: String(r.client_name ?? ""),
    clientPhone: (r.client_phone as string | null) ?? null,
    hasPassword: Boolean(r.password_hash),
    price: Number(r.price ?? 0),
    paid: Number(r.paid) === 1,
    activeUntil: (r.active_until as string | null) ?? null,
    notes: String(r.notes ?? ""),
    content: normalizeKonten(content),
    waTemplate: (r.wa_template as string | null) || DEFAULT_TEMPLATE,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export const RESERVED_SLUGS = new Set([
  "admin", "kelola", "demo", "contoh", "foto", "api", "_next", "masuk", "favicon.ico", "opengraph-image", "robots.txt", "sitemap.xml",
]);

export function cleanSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** Bisa dibuka publik: status aktif dan masa sewa belum lewat. */
export function isPublic(inv: Invitation, todayIso: string): boolean {
  return inv.status === "aktif" && (!inv.activeUntil || inv.activeUntil >= todayIso);
}

export function todayJakarta(nowMs: number): string {
  return new Date(nowMs + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Tanggal hari ini (WIB) ditambah sekian hari, untuk server component yang dirender per permintaan. */
export function hariIni(tambahHari = 0): string {
  return todayJakarta(Date.now() + tambahHari * 86400_000);
}

/** Data undangan untuk halaman tamu. Di-cache dan dibersihkan saat admin menyimpan. */
export async function getInvitationCached(slug: string): Promise<Invitation | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(`undangan:${slug}`);
  return getInvitationBySlug(slug);
}

export async function getInvitationBySlug(slug: string): Promise<Invitation | null> {
  const c = await db();
  const rs = await c.execute({ sql: "SELECT * FROM invitations WHERE slug = ?", args: [slug] });
  return rs.rows[0] ? toInvitation(rs.rows[0] as Row) : null;
}

export async function getInvitation(id: number): Promise<Invitation | null> {
  const c = await db();
  const rs = await c.execute({ sql: "SELECT * FROM invitations WHERE id = ?", args: [id] });
  return rs.rows[0] ? toInvitation(rs.rows[0] as Row) : null;
}

export type InvitationSummary = Invitation & {
  guestCount: number;
  sentCount: number;
  openedCount: number;
  hadirPax: number;
};

export async function listInvitations(): Promise<InvitationSummary[]> {
  const c = await db();
  const rs = await c.execute(`
    SELECT i.*,
      (SELECT COUNT(*) FROM guests g WHERE g.invitation_id = i.id) AS guest_count,
      (SELECT COUNT(*) FROM guests g WHERE g.invitation_id = i.id AND g.sent_at IS NOT NULL) AS sent_count,
      (SELECT COUNT(*) FROM guests g WHERE g.invitation_id = i.id AND g.opened_at IS NOT NULL) AS opened_count,
      (SELECT COALESCE(SUM(COALESCE(w.pax, 1)), 0) FROM wishes w WHERE w.invitation_id = i.id AND w.attendance = 'hadir') AS hadir_pax
    FROM invitations i ORDER BY i.created_at DESC, i.id DESC`);
  return rs.rows.map((r) => ({
    ...toInvitation(r as Row),
    guestCount: Number(r.guest_count),
    sentCount: Number(r.sent_count),
    openedCount: Number(r.opened_count),
    hadirPax: Number(r.hadir_pax),
  }));
}

export async function slugTaken(slug: string, exceptId?: number): Promise<boolean> {
  const c = await db();
  const rs = await c.execute({
    sql: "SELECT id FROM invitations WHERE slug = ? AND id <> ?",
    args: [slug, exceptId ?? -1],
  });
  return rs.rows.length > 0;
}

export type InvitationInput = {
  slug: string;
  theme: string;
  status: Status;
  clientName: string;
  clientPhone: string | null;
  price: number;
  paid: boolean;
  activeUntil: string | null;
  notes: string;
};

export async function createInvitation(input: InvitationInput, content: Konten): Promise<number> {
  const c = await db();
  const now = new Date().toISOString();
  const res = await c.execute({
    sql: `INSERT INTO invitations (slug, theme, status, client_name, client_phone, price, paid, active_until, notes, content, wa_template, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      input.slug, input.theme, input.status, input.clientName, normalizePhone(input.clientPhone),
      input.price, input.paid ? 1 : 0, input.activeUntil, input.notes,
      JSON.stringify(content), DEFAULT_TEMPLATE, now, now,
    ],
  });
  return Number(res.lastInsertRowid);
}

export async function updateInvitationMeta(id: number, input: InvitationInput) {
  const c = await db();
  await c.execute({
    sql: `UPDATE invitations SET slug = ?, theme = ?, status = ?, client_name = ?, client_phone = ?, price = ?, paid = ?,
          active_until = ?, notes = ?, updated_at = ? WHERE id = ?`,
    args: [
      input.slug, input.theme, input.status, input.clientName, normalizePhone(input.clientPhone),
      input.price, input.paid ? 1 : 0, input.activeUntil, input.notes, new Date().toISOString(), id,
    ],
  });
}

export async function updateInvitationContent(id: number, content: Konten) {
  const c = await db();
  await c.execute({
    sql: "UPDATE invitations SET content = ?, updated_at = ? WHERE id = ?",
    args: [JSON.stringify(content), new Date().toISOString(), id],
  });
}

export async function updateInvitationTheme(id: number, theme: string) {
  const c = await db();
  await c.execute({
    sql: "UPDATE invitations SET theme = ?, updated_at = ? WHERE id = ?",
    args: [theme, new Date().toISOString(), id],
  });
}

export async function updateTemplate(id: number, template: string) {
  const c = await db();
  await c.execute({ sql: "UPDATE invitations SET wa_template = ? WHERE id = ?", args: [template, id] });
}

export async function deleteInvitation(id: number) {
  const c = await db();
  await c.batch(
    [
      { sql: "DELETE FROM wishes WHERE invitation_id = ?", args: [id] },
      { sql: "DELETE FROM photos WHERE invitation_id = ?", args: [id] },
      { sql: "DELETE FROM guests WHERE invitation_id = ?", args: [id] },
      { sql: "DELETE FROM invitations WHERE id = ?", args: [id] },
    ],
    "write",
  );
}

/* ---------- Kata sandi klien ---------- */

const KATA = ["melati", "kenanga", "mawar", "kantil", "janur", "lurik", "kawung", "parang", "sekar", "wijaya"];

export function generatePassword(): string {
  const b = randomBytes(3);
  return `${KATA[b[0] % KATA.length]}-${1000 + ((b[1] << 8) | b[2]) % 9000}`;
}

function hash(password: string): string {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 32);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function setClientPassword(id: number, password: string) {
  const c = await db();
  await c.execute({ sql: "UPDATE invitations SET password_hash = ? WHERE id = ?", args: [hash(password), id] });
}

export async function checkClientPassword(slug: string, password: string): Promise<Invitation | null> {
  const c = await db();
  const rs = await c.execute({ sql: "SELECT * FROM invitations WHERE slug = ?", args: [slug] });
  const row = rs.rows[0] as Row | undefined;
  if (!row?.password_hash) return null;
  const [saltHex, keyHex] = String(row.password_hash).split(":");
  const expected = Buffer.from(keyHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 32);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? toInvitation(row) : null;
}
