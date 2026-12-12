export const DINA = ["Senen", "Selasa", "Rebo", "Kemis", "Jemuwah", "Setu", "Minggu"] as const;
export const PASARAN = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"] as const;

const NEPTU_DINA = [4, 3, 7, 8, 6, 9, 5];
const NEPTU_PASARAN = [5, 9, 7, 4, 8];

// Patokan: 20 Desember 2026 jatuh pada Minggu Legi.
const PATOKAN = Date.UTC(2026, 11, 20);

export type Weton = { dina: number; pasaran: number; neptu: number };

/** Hitung weton dari tanggal "YYYY-MM-DD". */
export function wetonOf(isoDate: string): Weton | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(t)) return null;
  const days = Math.round((t - PATOKAN) / 86400_000);
  const dina = (new Date(t).getUTCDay() + 6) % 7;
  const pasaran = ((days % 5) + 5) % 5;
  return { dina, pasaran, neptu: NEPTU_DINA[dina] + NEPTU_PASARAN[pasaran] };
}

export function wetonLabel(w: Weton) {
  return `${DINA[w.dina]} ${PASARAN[w.pasaran]}`;
}
