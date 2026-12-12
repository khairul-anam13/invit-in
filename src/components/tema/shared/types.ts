import type { Konten } from "@/lib/konten";

export type TamuInfo = {
  name: string;
  slug: string | null;
  attendance: "hadir" | "tidak" | null;
  pax: number | null;
};

/** Props yang diterima setiap tema undangan. */
export type TemaProps = {
  k: Konten;
  /** Slug undangan, atau "demo" untuk halaman contoh. */
  inv: string;
  /** null = halaman contoh: ucapan tidak disimpan dan daftar ucapan memakai data contoh. */
  invId: number | null;
  guest: Promise<TamuInfo | null>;
};

/** Objek kelas dari CSS module tema. Komponen bersama memakai nama kelas yang sama di setiap tema. */
export type Cx = { readonly [key: string]: string };
