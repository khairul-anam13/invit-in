import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { SEED_SRI_AGUS } from "@/content/seed";
import { DEFAULT_TEMPLATE } from "./message";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    theme TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draf',
    client_name TEXT NOT NULL DEFAULT '',
    client_phone TEXT,
    password_hash TEXT,
    price INTEGER NOT NULL DEFAULT 0,
    paid INTEGER NOT NULL DEFAULT 0,
    active_until TEXT,
    notes TEXT,
    content TEXT NOT NULL,
    wa_template TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invitation_id INTEGER,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT,
    grp TEXT,
    created_at TEXT NOT NULL,
    sent_at TEXT,
    sent_via TEXT,
    opened_at TEXT,
    attendance TEXT,
    pax INTEGER,
    responded_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS wishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invitation_id INTEGER,
    guest_id INTEGER,
    name TEXT NOT NULL,
    attendance TEXT,
    pax INTEGER,
    message TEXT,
    created_at TEXT NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    invitation_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    data BLOB NOT NULL,
    thumb BLOB NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS photos_inv ON photos (invitation_id)`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
];

/**
 * Koneksi disimpan di globalThis supaya hot reload tidak membuka koneksi baru terus.
 * Naikkan SKEMA setiap kali SCHEMA atau migrate() berubah, agar server dev yang sedang jalan ikut migrasi.
 */
const SKEMA = 3;
const globalForDb = globalThis as unknown as { __undanganDb?: Promise<Client>; __undanganSkema?: number };

async function columns(c: Client, table: string): Promise<Set<string>> {
  const rs = await c.execute(`PRAGMA table_info(${table})`);
  return new Set(rs.rows.map((r) => String(r.name)));
}

/** Database lama (satu undangan) dipindah ke model banyak undangan. */
async function migrate(c: Client) {
  for (const table of ["guests", "wishes"]) {
    if (!(await columns(c, table)).has("invitation_id")) {
      await c.execute(`ALTER TABLE ${table} ADD COLUMN invitation_id INTEGER`);
    }
  }
  await c.batch(
    [
      "CREATE INDEX IF NOT EXISTS guests_inv ON guests (invitation_id)",
      "CREATE INDEX IF NOT EXISTS wishes_inv ON wishes (invitation_id, created_at DESC)",
    ],
    "write",
  );

  const count = await c.execute("SELECT COUNT(*) AS n FROM invitations");
  if (Number(count.rows[0].n) > 0) return;

  const now = new Date().toISOString();
  const oldTemplate = await c.execute("SELECT value FROM settings WHERE key = 'wa_template'");
  const res = await c.execute({
    sql: `INSERT INTO invitations (slug, theme, status, client_name, price, paid, active_until, content, wa_template, created_at, updated_at)
          VALUES ('sri-agus', 'janur-lurik', 'aktif', 'Kel. Bp. Nyono (Hadi Wiyono)', 0, 0, '2027-01-20', ?, ?, ?, ?)`,
    args: [
      JSON.stringify(SEED_SRI_AGUS),
      oldTemplate.rows[0] ? String(oldTemplate.rows[0].value) : DEFAULT_TEMPLATE,
      now,
      now,
    ],
  });
  const id = Number(res.lastInsertRowid);
  await c.batch(
    [
      { sql: "UPDATE guests SET invitation_id = ? WHERE invitation_id IS NULL", args: [id] },
      { sql: "UPDATE wishes SET invitation_id = ? WHERE invitation_id IS NULL", args: [id] },
    ],
    "write",
  );
}

async function init(): Promise<Client> {
  // Integrasi Turso di Vercel mengisi nama TURSO_*.
  let url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL;
  if (!url) {
    const dir = path.join(process.cwd(), "data");
    mkdirSync(dir, { recursive: true });
    url = "file:" + path.join(dir, "undangan.db").replace(/\\/g, "/");
  }
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined });
  await client.batch(SCHEMA, "write");
  await migrate(client);
  return client;
}

export function db(): Promise<Client> {
  if (!globalForDb.__undanganDb || globalForDb.__undanganSkema !== SKEMA) {
    globalForDb.__undanganSkema = SKEMA;
    globalForDb.__undanganDb = init().catch((err) => {
      globalForDb.__undanganDb = undefined;
      throw err;
    });
  }
  return globalForDb.__undanganDb;
}
