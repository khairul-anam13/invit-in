import { hz, jadwal } from "./jadwal";

/** Musik 8-bit: gelombang kotak untuk melodi, segitiga untuk bas. Melodi asli, 8 birama. */
const _ = null;
const MELODI: (number | null)[] = [
  72, _, 76, 79, _, 76, 81, _, 79, _, 76, _, 74, _, _, _,
  74, _, 77, 81, _, 77, 83, _, 81, _, 77, _, 76, _, _, _,
  76, _, 79, 84, _, 83, 81, _, 79, 81, 79, 76, 72, _, 74, _,
  76, _, 74, 72, _, 69, 74, _, 71, _, 74, _, 72, _, _, _,
];
const AKOR = [[48, 64, 67], [45, 60, 64], [50, 65, 69], [43, 62, 67], [48, 64, 67], [41, 60, 65], [45, 60, 64], [43, 59, 65]];

export function createChip(ctx: AudioContext) {
  const master = ctx.createGain();
  const saring = ctx.createBiquadFilter();
  saring.type = "lowpass";
  saring.frequency.value = 5200;
  master.connect(saring).connect(ctx.destination);

  function bip(jenis: OscillatorType, midi: number, t: number, vol: number, panjang: number) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = jenis;
    o.frequency.value = hz(midi);
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol * 0.7, t + panjang * 0.5);
    g.gain.linearRampToValueAtTime(0, t + panjang);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + panjang + 0.02);
  }

  return jadwal(ctx, master, {
    volume: 0.5,
    durasi: 0.15,
    nada(i, t) {
      const n = MELODI[i % 64];
      if (n) bip("square", n, t, 0.07, 0.17);
      const [bas, a, b] = AKOR[Math.floor((i % 64) / 8)];
      if (i % 4 === 0) bip("triangle", bas + (i % 8 === 4 ? 12 : 0), t, 0.2, 0.22);
      if (i % 2 === 1) bip("square", i % 4 === 1 ? a : b, t, 0.018, 0.09);
    },
  });
}
