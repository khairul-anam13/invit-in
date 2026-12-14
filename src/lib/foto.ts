import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { MAKS_FOTO, type Foto } from "./konten";

const MAKS_BYTE = 900_000;

/** Kenali JPEG, PNG, WebP dari isi berkasnya, bukan dari nama atau tipe kiriman. */
function jenis(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const teks = (i: number) => String.fromCharCode(...b.subarray(i, i + 4));
  if (teks(0) === "RIFF" && teks(8) === "WEBP") return "image/webp";
  return null;
}

/** Foto disimpan di database dalam dua ukuran: besar untuk layar penuh, kecil untuk daftar. */
export async function simpanFoto(invId: number, besar: File, kecil: File, w: number, h: number): Promise<Foto> {
  const [data, thumb] = await Promise.all([besar, kecil].map(async (f) => new Uint8Array(await f.arrayBuffer())));
  const tipe = jenis(data);
  if (!tipe || jenis(thumb) !== tipe) throw new Error("Berkas bukan foto JPEG, PNG, atau WebP.");
  if (data.length + thumb.length > MAKS_BYTE) throw new Error("Foto terlalu besar.");
  const c = await db();
  const n = await c.execute({ sql: "SELECT COUNT(*) AS n FROM photos WHERE invitation_id = ?", args: [invId] });
  if (Number(n.rows[0].n) >= MAKS_FOTO) throw new Error(`Maksimal ${MAKS_FOTO} foto.`);
  const id = randomBytes(12).toString("hex");
  await c.execute({
    sql: "INSERT INTO photos (id, invitation_id, type, data, thumb, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    args: [id, invId, tipe, data, thumb, new Date().toISOString()],
  });
  const ukuran = (x: number) => Math.max(1, Math.min(4000, Math.round(x) || 1));
  return { id, w: ukuran(w), h: ukuran(h) };
}

export async function hapusFotoDb(invId: number, id: string) {
  const c = await db();
  await c.execute({ sql: "DELETE FROM photos WHERE id = ? AND invitation_id = ?", args: [id, invId] });
}

export async function bacaFoto(id: string, kecil: boolean): Promise<{ tipe: string; data: ArrayBuffer } | null> {
  const c = await db();
  const rs = await c.execute({ sql: `SELECT type, ${kecil ? "thumb" : "data"} AS isi FROM photos WHERE id = ?`, args: [id] });
  const r = rs.rows[0];
  return r ? { tipe: String(r.type), data: r.isi as ArrayBuffer } : null;
}
