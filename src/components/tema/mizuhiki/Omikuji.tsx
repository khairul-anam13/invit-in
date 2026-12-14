"use client";

import { useState } from "react";
import { buzz } from "../shared/store";
import s from "./mizuhiki.module.css";

const RAMALAN = [
  ["Rezeki", "Porsi kedua di prasmanan nanti tidak akan ada yang menghitung."],
  ["Perjalanan", "Jalan ke tempat acara lancar, dan parkirnya dekat pintu."],
  ["Pertemuan", "Anda akan bertemu kawan yang sudah lama ingin Anda sapa."],
  ["Asmara", "Yang sudah berdua makin rukun. Yang masih sendiri, perhatikan meja sebelah."],
  ["Kesehatan", "Banyak tertawa minggu ini. Badan terasa lebih ringan sesudahnya."],
  ["Keluarga", "Satu foto bersama dari hari itu akan dipajang lama di ruang tamu."],
  ["Doa", "Doa yang Anda titipkan untuk mempelai kembali juga kepada Anda."],
];

/** Kotak omikuji: dikocok saat diketuk, lalu batang dan kertas ramalan keluar. */
export function Omikuji() {
  const [no, setNo] = useState<number | null>(null);
  const [kocok, setKocok] = useState(false);

  function ambil() {
    if (kocok) return;
    setKocok(true);
    buzz([30, 40, 30, 40, 30, 40, 60]);
    setTimeout(() => {
      const acak = Math.random();
      setNo((lama) => {
        if (lama === null) return Math.floor(acak * RAMALAN.length);
        // Jangan keluar ramalan yang sama dua kali berturut-turut.
        const n = Math.floor(acak * (RAMALAN.length - 1));
        return n >= lama ? n + 1 : n;
      });
      setKocok(false);
    }, 900);
  }

  const buka = (no !== null && !kocok) || undefined;
  return (
    <div className={s.omikuji}>
      <button type="button" className={s.kotak} data-kocok={kocok || undefined} data-buka={buka} onClick={ambil}>
        <svg viewBox="0 0 120 190" aria-hidden="true">
          <g className={s.batang}>
            <rect x="55" y="4" width="10" height="70" rx="2" fill="#e9d3a4" />
            <rect x="55" y="4" width="10" height="14" rx="2" className={s.batangUjung} />
          </g>
          <path d="M20 46 60 60v122l-40-18z" className={s.kotakSisi} />
          <path d="M60 60v122l40-18V46z" className={s.kotakSisi2} />
          <path d="M20 46 60 32l40 14-40 14zM52 46a8 3.4 0 1 0 16 0 8 3.4 0 1 0-16 0z" fillRule="evenodd" className={s.kotakAtas} />
          <circle cx="40" cy="112" r="11" fill="#fff" />
        </svg>
        <span>{kocok ? "Mengocok…" : no === null ? "Ketuk untuk mengocok" : "Kocok lagi"}</span>
      </button>
      <div className={s.kertas} data-buka={buka} role="status">
        <div>
          {no !== null && (
            <div className={s.kertasIsi}>
              <p className={s.kertasJudul}>{RAMALAN[no][0]}</p>
              <p>{RAMALAN[no][1]}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
