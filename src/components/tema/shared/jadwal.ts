/**
 * Penjadwal nada bersama untuk musik sintesis: memanggil nada(langkah, waktu) sedikit lebih awal
 * dari waktunya, dengan volume yang naik dan turun halus saat mulai dan berhenti.
 */
export function jadwal(
  ctx: AudioContext,
  master: GainNode,
  { volume, durasi, nada }: { volume: number; durasi: number; nada: (langkah: number, t: number) => void },
) {
  let timer: ReturnType<typeof setInterval> | null = null;
  let langkah = 0;
  let next = 0;
  master.gain.value = 0;

  const luncur = (ke: number, detik: number) => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(ke, now + detik);
  };
  const tick = () => {
    while (next < ctx.currentTime + 0.4) {
      nada(langkah++, next);
      next += durasi;
    }
  };

  return {
    start() {
      if (timer) return;
      luncur(volume, 1);
      next = ctx.currentTime + 0.1;
      tick();
      timer = setInterval(tick, 120);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
      luncur(0, 0.5);
    },
  };
}

export const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
