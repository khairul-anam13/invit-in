/** Gambar piksel dalam bentuk peta huruf. Dipakai bersama oleh SVG di halaman dan kanvas permainan. */
const WARNA: Record<string, string> = {
  h: "#4a2c2a",
  s: "#f0b68c",
  r: "#f08f8f",
  k: "#3a2560",
  w: "#ffffff",
  p: "#f47fae",
  y: "#ffc94d",
  b: "#4b5fd0",
  n: "#35408f",
  m: "#6fd3c4",
  g: "#3f9f73",
  o: "#d9744a",
};

export const PRIA = [
  "...nnnnnn...",
  "..nnnnnnnn..",
  "..nyyyyyyn..",
  "..hssssssh..",
  "..skssssks..",
  "..rssssssr..",
  "...ssssss...",
  "..bbwwwwbb..",
  ".bbbwppwbbb.",
  ".bbbbwwbbbb.",
  ".sbbbwwbbbs.",
  "..bbbyybbb..",
  "..bbbbbbbb..",
  "..nnn..nnn..",
  "..nnn..nnn..",
  "..kkk..kkk..",
];

export const WANITA = [
  ".....yy.....",
  "...hhhhhh...",
  "..hhhhhhhhp.",
  "..hhsssshhp.",
  "..hssssssh..",
  "..skssssks..",
  "..rssssssr..",
  "...ssssss...",
  "...wwwwww...",
  "..wwwppwww..",
  ".swwwwwwwws.",
  "..wwwyywww..",
  "..wwwwwwww..",
  ".wwwwwwwwww.",
  ".wpwwpwwpww.",
  "wwwwwwwwwwww",
];

/** Pria dengan kaki melangkah, untuk gerak lari. */
export const PRIA_LARI = [...PRIA.slice(0, 13), "..nnnnnnn...", ".nnn...nnn..", ".kk.....kkk."];

export const HATI = ["pp...pp", "pwp.ppp", "ppppppp", "ppppppp", ".ppppp.", "..ppp..", "...p..."];

export const POT = ["..g.g..", ".ggpgg.", "..ggg..", "ooooooo", ".ooooo.", ".ooooo.", "..ooo.."];

export type Kotak = { x: number; y: number; w: number; c: string };

/** Ubah peta menjadi baris-baris kotak sewarna, dengan garis tepi satu piksel di sekelilingnya. */
export function urai(peta: string[], tepi = "#3a2560"): { w: number; h: number; kotak: Kotak[] } {
  const w = peta[0].length + 2;
  const h = peta.length + 2;
  const isi = (x: number, y: number) => {
    const c = peta[y - 1]?.[x - 1];
    return c && c !== "." ? c : null;
  };
  const kotak: Kotak[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const huruf = isi(x, y);
      const c = huruf ? WARNA[huruf] : isi(x - 1, y) || isi(x + 1, y) || isi(x, y - 1) || isi(x, y + 1) ? tepi : null;
      if (!c) continue;
      const akhir = kotak.at(-1);
      if (akhir && akhir.y === y && akhir.c === c && akhir.x + akhir.w === x) akhir.w++;
      else kotak.push({ x, y, w: 1, c });
    }
  }
  return { w, h, kotak };
}
