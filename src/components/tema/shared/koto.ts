import { hz, jadwal } from "./jadwal";

/** Petikan koto di tangga nada hirajoshi (D Es G A Bes). Melodi asli, pelan dan banyak jeda. */
const _ = null;
const MELODI: (number | null)[] = [
  74, _, _, 70, 69, _, 67, _, 69, _, _, _, 62, _, _, _,
  67, _, 69, 70, 74, _, _, 75, 74, _, 70, _, 69, _, _, _,
  79, _, _, 75, 74, _, 70, _, 69, _, 70, 69, 67, _, _, _,
  63, _, 67, _, 69, _, 70, 69, 67, _, 63, _, 62, _, _, _,
];
const BAS = [50, 43, 50, 46, 43, 45, 51, 50];

export function createKoto(ctx: AudioContext) {
  const master = ctx.createGain();
  const gema = ctx.createDelay(1);
  gema.delayTime.value = 0.31;
  const umpan = ctx.createGain();
  umpan.gain.value = 0.28;
  gema.connect(umpan).connect(gema);
  umpan.connect(master);
  master.connect(ctx.destination);

  function petik(midi: number, t: number, vol: number, panjang: number) {
    const f = hz(midi);
    const saring = ctx.createBiquadFilter();
    saring.type = "lowpass";
    saring.frequency.setValueAtTime(Math.min(f * 9, 9000), t);
    saring.frequency.exponentialRampToValueAtTime(f * 1.6, t + panjang * 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + panjang);
    saring.connect(g);
    g.connect(master);
    g.connect(gema);
    for (const [jenis, beda] of [["sawtooth", 1], ["triangle", 1.003]] as const) {
      const o = ctx.createOscillator();
      o.type = jenis;
      // Senar sedikit lebih tinggi saat ditarik, lalu turun ke nadanya.
      o.frequency.setValueAtTime(f * beda * 1.012, t);
      o.frequency.exponentialRampToValueAtTime(f * beda, t + 0.06);
      o.connect(saring);
      o.start(t);
      o.stop(t + panjang + 0.05);
    }
  }

  return jadwal(ctx, master, {
    volume: 0.55,
    durasi: 0.3,
    nada(i, t) {
      const n = MELODI[i % MELODI.length];
      if (n) petik(n, t, 0.13, 1.8);
      if (i % 8 === 0) petik(BAS[(i / 8) % BAS.length], t, 0.12, 2.6);
      // Sapuan senar naik di akhir putaran.
      if (i % 64 === 61) [62, 63, 67, 69, 70, 74].forEach((m, j) => petik(m, t + j * 0.07, 0.06, 1.4));
    },
  });
}
