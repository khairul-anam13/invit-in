/**
 * Gendhing pendek yang disintesis langsung di peramban, tanpa file audio.
 * Laras slendro, saron membawa balungan, peking mengisi, kenong-kempul-gong
 * menandai gatra. Tiap bilah dibunyikan dua kali dengan selisih beberapa Hz
 * supaya muncul "ombak", alunan khas gamelan.
 */

const SLENDRO: Record<string, number> = {
  "1": 280,
  "2": 321.6,
  "3": 369.5,
  "5": 424.4,
  "6": 487.5,
  "!": 560, // 1 tinggi
};

// Dua gongan, masing-masing 16 ketukan. "." berarti tidak dipukul.
const BALUNGAN = [
  "2126", "2123", "5321", "3216",
  "5616", "5321", "2356", "5321",
].join("") + ["2126", "2123", "5321", "3216", "3532", "5321", "6!65", "3216"].join("");

const BEAT = 0.78;

export type Gamelan = { start: () => void; stop: () => void };

function impulse(ctx: AudioContext, seconds: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  return buf;
}

export function createGamelan(ctx: AudioContext): Gamelan {
  const master = ctx.createGain();
  master.gain.value = 0;
  const dry = ctx.createGain();
  dry.gain.value = 0.8;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx, 2.6);
  dry.connect(master);
  wet.connect(verb).connect(master);
  master.connect(ctx.destination);

  function voice(freq: number, t: number, partials: [number, number, number][], vol: number) {
    // partials: [kelipatan, amplitudo, lama redam]
    const out = ctx.createGain();
    out.gain.value = vol;
    out.connect(dry);
    out.connect(wet);
    for (const [mult, amp, decay] of partials) {
      for (const detune of [0, 3.5]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq * mult + detune;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(amp * 0.5, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + decay + 0.05);
      }
    }
  }

  const saron = (f: number, t: number) =>
    voice(f, t, [[1, 1, 1.6], [2.76, 0.28, 0.5], [5.4, 0.08, 0.18]], 0.22);
  const peking = (f: number, t: number) =>
    voice(f * 2, t, [[1, 1, 0.7], [2.76, 0.2, 0.2]], 0.08);
  const kenong = (f: number, t: number) =>
    voice(f / 2, t, [[1, 1, 2.6], [2.02, 0.4, 1.4], [3.0, 0.1, 0.5]], 0.2);
  const kempul = (f: number, t: number) =>
    voice(f / 4, t, [[1, 1, 3.2], [2.0, 0.3, 1.6]], 0.26);
  const gong = (t: number) =>
    voice(62, t, [[1, 1, 7], [1.5, 0.25, 4], [2.0, 0.35, 5]], 0.42);

  let timer: ReturnType<typeof setInterval> | null = null;
  let step = 0;
  let next = 0;

  function schedule(i: number, t: number) {
    const ch = BALUNGAN[i % BALUNGAN.length];
    const f = SLENDRO[ch];
    const pos = (i % 16) + 1; // ketukan ke-1..16 dalam satu gongan
    if (f) {
      saron(f, t);
      peking(f, t);
      peking(f, t + BEAT / 2);
      if (pos % 4 === 0) kenong(f, t);
      if (pos === 6 || pos === 10 || pos === 14) kempul(f, t);
    }
    if (pos === 16) gong(t + 0.02);
  }

  function tick() {
    while (next < ctx.currentTime + 0.4) {
      schedule(step, next);
      step++;
      next += BEAT;
    }
  }

  return {
    start() {
      if (timer) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.55, now + 2.5);
      next = now + 0.15;
      tick();
      timer = setInterval(tick, 120);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.8);
    },
  };
}
