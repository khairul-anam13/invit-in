"use client";

import { useSisa } from "../shared/Countdown";

/** Hitung mundur versi tenang: satu kalimat. */
export function SisaHari({ iso, className }: { iso: string; className: string }) {
  const sisa = useSisa(iso);
  let text = " ";
  if (sisa === "today") text = "Hari ini. Selamat datang.";
  else if (sisa === "past") text = "Acara sudah berlangsung. Terima kasih atas doanya.";
  else if (sisa) text = sisa.d > 0 ? `Tinggal ${sisa.d} hari lagi.` : `Tinggal ${sisa.j} jam ${sisa.m} menit lagi.`;
  return (
    <p className={className} aria-live="off">
      {text}
    </p>
  );
}
