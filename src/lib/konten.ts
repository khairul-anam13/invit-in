/**
 * Isi undangan yang bisa diubah dari panel admin. Disimpan sebagai JSON di kolom invitations.content.
 * Modul ini dipakai di server dan klien, jadi tanpa akses database.
 */
import { wetonOf, DINA, PASARAN } from "./weton";

export type Mempelai = {
  gelar: string;
  nama: string;
  panggilan: string;
  /** Nama panggilan dalam aksara Jawa. Kosong = tidak ditampilkan. */
  aksara: string;
  orangTua: string;
  alamat: string;
};

export type Acara = {
  nama: string;
  keterangan: string;
  tanggal: string; // YYYY-MM-DD
  mulai: string; // HH:MM
  selesai: string; // HH:MM, "Selesai", atau kosong
  tempat: string;
};

export type Lokasi = {
  nama: string;
  alamat: string;
  lat: number | null;
  lng: number | null;
  /** Link embed Google Maps. Kosong = dibuat dari lat/lng. */
  embed: string;
};

export type Musik = "gamelan" | "kotak-musik" | "koto" | "chip" | "tanpa";

/** Pilihan musik beserta namanya di panel dan katalog. */
export const MUSIK: [Musik, string][] = [
  ["gamelan", "Gamelan slendro"],
  ["kotak-musik", "Kotak musik"],
  ["koto", "Petikan koto"],
  ["chip", "Musik 8-bit"],
  ["tanpa", "Tanpa musik"],
];

export const namaMusik = (m: Musik) => MUSIK.find(([id]) => id === m)?.[1] ?? "";

/** Foto undangan. Berkasnya di tabel photos, di sini hanya id dan ukuran asli. */
export type Foto = { id: string; w: number; h: number };
export const MAKS_FOTO = 12;

export function fotoUrl(f: Foto, kecil = false): string {
  if (f.id.startsWith("contoh-")) return `/contoh/${f.id}${kecil ? "-k" : ""}.webp`;
  return `/foto/${f.id}${kecil ? "?k=1" : ""}`;
}

export type Zona = "WIB" | "WITA" | "WIT";

export type Konten = {
  urutan: "wanita" | "pria";
  wanita: Mempelai;
  pria: Mempelai;
  acara: Acara[];
  lokasi: Lokasi;
  zona: Zona;
  salamIslami: boolean;
  pembuka: string;
  ajakan: string;
  pengundang: { salam: string; nama: string; alias: string };
  musik: Musik;
  /** Warna aksen pilihan klien (hex). Kosong = warna bawaan tema. */
  aksen: string;
  /** Foto pertama menjadi foto utama. */
  foto: Foto[];
};

export const ZONA_OFFSET: Record<Zona, string> = { WIB: "+07:00", WITA: "+08:00", WIT: "+09:00" };

const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatTanggal(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${BULAN[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatJam(hhmm: string): string {
  return hhmm.replace(":", ".");
}

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/** Nama hari dalam bahasa Indonesia untuk tanggal YYYY-MM-DD. */
export function namaHari(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : HARI[d.getUTCDay()];
}

/** "Minggu Legi" untuk tanggal YYYY-MM-DD. */
export function dintenPasaran(iso: string): { dina: string; pasaran: string } {
  const w = wetonOf(iso);
  return w ? { dina: DINA[w.dina], pasaran: PASARAN[w.pasaran] } : { dina: "", pasaran: "" };
}

/** Acara utama untuk hitung mundur: acara pertama. */
export function acaraUtama(k: Konten): Acara | null {
  return k.acara[0] ?? null;
}

export function tanggalUtama(k: Konten): string {
  return k.acara[0]?.tanggal ?? "";
}

export function hariH(k: Konten): string {
  const a = acaraUtama(k);
  if (!a) return "";
  return `${a.tanggal}T${a.mulai || "08:00"}:00${ZONA_OFFSET[k.zona]}`;
}

export function rentangJam(a: Acara, zona: Zona): string {
  const mulai = `${formatJam(a.mulai)} ${zona}`;
  if (!a.selesai) return mulai;
  return /^\d/.test(a.selesai) ? `${formatJam(a.mulai)} - ${formatJam(a.selesai)} ${zona}` : `${mulai} - ${a.selesai.toLowerCase()}`;
}

export function pasangan(k: Konten): [Mempelai, Mempelai] {
  return k.urutan === "pria" ? [k.pria, k.wanita] : [k.wanita, k.pria];
}

export function judulPasangan(k: Konten): string {
  const [a, b] = pasangan(k);
  return `${a.panggilan} & ${b.panggilan}`;
}

function toGCal(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function calendarUrl(k: Konten): string {
  const a = k.acara[k.acara.length - 1];
  if (!a) return "";
  const off = ZONA_OFFSET[k.zona];
  const start = `${a.tanggal}T${a.mulai || "08:00"}:00${off}`;
  const endTime = /^\d{1,2}:\d{2}$/.test(a.selesai) ? a.selesai : null;
  const end = endTime
    ? `${a.tanggal}T${endTime}:00${off}`
    : new Date(Date.parse(start) + 4 * 3600_000).toISOString();
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Pernikahan ${judulPasangan(k)}`,
    dates: `${toGCal(start)}/${toGCal(end)}`,
    location: `${k.lokasi.nama} ${k.lokasi.alamat}`.trim(),
    details: k.acara.map((x) => `${x.nama}: ${formatJam(x.mulai)} ${k.zona}`).join("\n"),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function mapLinks(l: Lokasi): { embed: string; rute: string; buka: string } | null {
  const hasPoint = l.lat != null && l.lng != null;
  const q = hasPoint ? `${l.lat},${l.lng}` : encodeURIComponent(`${l.nama} ${l.alamat}`.trim());
  if (!hasPoint && !l.embed && !l.alamat) return null;
  return {
    embed: l.embed || `https://maps.google.com/maps?q=${q}&z=17&output=embed`,
    rute: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    buka: `https://www.google.com/maps/search/?api=1&query=${q}`,
  };
}

/** Baca titik dan link embed dari iframe, link embed, atau link Google Maps yang ditempel. */
export function parseMapInput(raw: string): Partial<Lokasi> {
  const text = raw.trim();
  if (!text) return {};
  const src = /src="([^"]+)"/.exec(text)?.[1] ?? text;
  const out: Partial<Lokasi> = {};
  const pb = /!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/.exec(src);
  const at = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(src);
  const q = /[?&](?:q|query|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/.exec(src);
  const plain = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(text);
  if (pb) {
    out.lng = Number(pb[1]);
    out.lat = Number(pb[2]);
  } else if (at) {
    out.lat = Number(at[1]);
    out.lng = Number(at[2]);
  } else if (q) {
    out.lat = Number(q[1]);
    out.lng = Number(q[2]);
  } else if (plain) {
    out.lat = Number(plain[1]);
    out.lng = Number(plain[2]);
  }
  if (/google\.[^/]+\/maps\/embed/.test(src)) out.embed = src;
  return out;
}

export function kontenKosong(): Konten {
  const mempelai = (): Mempelai => ({ gelar: "", nama: "", panggilan: "", aksara: "", orangTua: "", alamat: "" });
  return {
    urutan: "wanita",
    wanita: mempelai(),
    pria: mempelai(),
    acara: [
      { nama: "Akad Nikah", keterangan: "", tanggal: "", mulai: "08:00", selesai: "", tempat: "" },
      { nama: "Resepsi", keterangan: "", tanggal: "", mulai: "11:00", selesai: "Selesai", tempat: "" },
    ],
    lokasi: { nama: "", alamat: "", lat: null, lng: null, embed: "" },
    zona: "WIB",
    salamIslami: true,
    pembuka: "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
    ajakan: "Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir pada:",
    pengundang: { salam: "Kami yang berbahagia,", nama: "", alias: "" },
    musik: "kotak-musik",
    aksen: "",
    foto: [],
  };
}

/** Lengkapi konten dari database supaya kolom baru selalu ada. */
export function normalizeKonten(raw: unknown): Konten {
  const base = kontenKosong();
  const k = (raw && typeof raw === "object" ? raw : {}) as Partial<Konten>;
  return {
    ...base,
    ...k,
    wanita: { ...base.wanita, ...(k.wanita ?? {}) },
    pria: { ...base.pria, ...(k.pria ?? {}) },
    lokasi: { ...base.lokasi, ...(k.lokasi ?? {}) },
    pengundang: { ...base.pengundang, ...(k.pengundang ?? {}) },
    foto: Array.isArray(k.foto) ? k.foto : [],
    acara: Array.isArray(k.acara) ? k.acara.map((a) => ({ ...base.acara[0], ...a })) : base.acara,
  };
}
