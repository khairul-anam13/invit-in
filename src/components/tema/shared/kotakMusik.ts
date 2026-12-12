/**
 * Kotak musik yang disintesis di peramban: sisir logam dipetik, tempo 3/4.
 * Melodi asli, 16 birama, diulang.
 */
const B = null;
// Melodi: 6 ketukan seperdelapan per birama, angka = nada MIDI.
const MELODI: (number | null)[][] = [
  [76, B, 79, B, 84, B], [83, B, 81, B, 76, B], [77, B, 81, B, 84, B], [86, B, 83, B, 79, B],
  [76, 79, 84, B, 88, B], [86, B, 83, B, 79, B], [81, B, 84, B, 81, 77], [79, B, B, B, B, B],
  [84, B, 83, B, 81, B], [81, B, 79, B, 77, B], [76, B, 79, B, 84, B], [83, B, 86, B, 79, B],
  [81, B, 84, B, 89, B], [88, B, 86, B, 83, B], [84, B, 79, B, 76, B], [84, B, B, B, B, B],
];
// Akor per birama (nada dasar, terts, kwint) untuk iringan petikan.
const C = [60, 64, 67], Am = [57, 60, 64], F = [53, 57, 60], G = [55, 59, 62], Em = [52, 55, 59];
const AKOR = [C, Am, F, G, C, Em, F, G, Am, F, C, G, F, G, C, C];
const SEPERDELAPAN = 0.26;

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function impulse(ctx: AudioContext, seconds: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  }
  return buf;
}

export function createKotakMusik(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0;
  const dry = ctx.createGain();
  dry.gain.value = 0.7;
  const wet = ctx.createGain();
  wet.gain.value = 0.4;
  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx, 2.2);
  dry.connect(master);
  wet.connect(verb).connect(master);
  master.connect(ctx.destination);

  function pluck(m: number, t: number, vol: number) {
    const f = hz(m);
    const out = ctx.createGain();
    out.gain.value = vol;
    out.connect(dry);
    out.connect(wet);
    // Gigi sisir: nada dasar panjang, parsial tinggi cepat hilang.
    for (const [mult, amp, decay] of [[1, 1, 1.8], [3, 0.18, 0.35], [5.4, 0.06, 0.12]] as const) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }

  let timer: ReturnType<typeof setInterval> | null = null;
  let step = 0;
  let next = 0;

  function schedule(i: number, t: number) {
    const bar = Math.floor(i / 6) % MELODI.length;
    const pos = i % 6;
    const note = MELODI[bar][pos];
    if (note) pluck(note, t, 0.16);
    const akor = AKOR[bar];
    if (pos === 0) pluck(akor[0], t, 0.1);
    if (pos === 2) pluck(akor[1] + 12, t, 0.06);
    if (pos === 4) pluck(akor[2] + 12, t, 0.06);
  }

  function tick() {
    while (next < ctx.currentTime + 0.4) {
      schedule(step, next);
      step++;
      // Sedikit rubato supaya tidak terdengar seperti mesin.
      next += SEPERDELAPAN * (step % 6 === 0 ? 1.08 : 1);
    }
  }

  return {
    start() {
      if (timer) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.6, now + 1.5);
      next = now + 0.1;
      tick();
      timer = setInterval(tick, 120);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.6);
    },
  };
}
