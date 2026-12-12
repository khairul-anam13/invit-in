"use client";

import { useSisa } from "../shared/Countdown";
import s from "./diorama.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** Hitung mundur dengan angka yang berbalik dalam 3D setiap kali berubah. */
export function FlipCount({ iso }: { iso: string }) {
  const sisa = useSisa(iso);
  if (sisa === "today") return <p className={s.countToday}>Hari ini. Selamat datang.</p>;
  if (sisa === "past") return <p className={s.countToday}>Acara sudah berlangsung. Terima kasih.</p>;
  const cells: [string, string][] = sisa
    ? [[String(sisa.d), "hari"], [pad(sisa.j), "jam"], [pad(sisa.m), "menit"], [pad(sisa.dt), "detik"]]
    : [["--", "hari"], ["--", "jam"], ["--", "menit"], ["--", "detik"]];
  return (
    <div className={s.flipCount} role="timer" aria-label={sisa ? `${sisa.d} hari ${sisa.j} jam lagi` : undefined}>
      {cells.map(([n, l]) => (
        <div key={l} className={s.flipCell}>
          <span className={s.flipKotak} aria-hidden="true">
            <span key={n} className={s.flipAngka}>
              {n}
            </span>
          </span>
          <span className={s.flipLabel} aria-hidden="true">
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}
