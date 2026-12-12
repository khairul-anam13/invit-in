import type { Cx } from "./types";

/** Gabungkan kelas dasar dengan kelas tema yang bernama sama. */
export function gabung(base: Cx, tema: Cx): Cx {
  const out: Record<string, string> = { ...tema };
  for (const [k, v] of Object.entries(base)) out[k] = tema[k] ? `${v} ${tema[k]}` : v;
  return out;
}
