"use client";

import { useEffect, useRef, useState } from "react";
import { buzz } from "../shared/store";
import { Skuter } from "./Skuter";
import s from "./boncengan.module.css";

/** Klakson dua nada. Dibuat langsung supaya tidak perlu berkas suara. */
function klakson() {
  const AC = window.AudioContext;
  if (!AC) return;
  const ctx = new AC();
  const g = ctx.createGain();
  g.connect(ctx.destination);
  g.gain.value = 0;
  [0, 0.17].forEach((t) => {
    g.gain.setValueAtTime(0.07, ctx.currentTime + t);
    g.gain.setValueAtTime(0, ctx.currentTime + t + 0.11);
  });
  [466, 587].forEach((f) => {
    const o = ctx.createOscillator();
    o.type = "square";
    o.frequency.value = f;
    o.connect(g);
    o.start();
    o.stop(ctx.currentTime + 0.32);
  });
  setTimeout(() => ctx.close(), 600);
}

const SAPAAN = ["Tin tin!", "Permisi, mau nikah!", "Pegangan, ya!", "Sampai ketemu di sana!"];

/**
 * Pemandangan yang bergerak bersama guliran. Satu pendengar gulir menulis beberapa variabel CSS
 * di pembungkus; sisanya transform dan opacity, jadi HP murah tidak perlu menata ulang halaman.
 */
export function Panggung() {
  const ref = useRef<HTMLDivElement>(null);
  const [sapa, setSapa] = useState<{ n: number; tampil: boolean }>({ n: -1, tampil: false });
  const jeda = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let antre = 0;
    let akhir = window.scrollY;
    let berhenti: ReturnType<typeof setTimeout>;
    const tulis = () => {
      antre = 0;
      const y = Math.max(0, window.scrollY);
      const p = Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--jalan", `${-(y % 120)}px`);
      el.style.setProperty("--pohon", `${-((y * 0.4) % 420)}px`);
      el.style.setProperty("--w", `${Math.round((y * 1.6) % 360)}deg`);
      if (Math.abs(y - akhir) > 2) {
        el.dataset.arah = y < akhir ? "balik" : "maju";
        el.dataset.laju = "";
        clearTimeout(berhenti);
        berhenti = setTimeout(() => delete el.dataset.laju, 160);
      }
      el.toggleAttribute("data-tiba", p > 0.985);
      akhir = y;
    };
    const minta = () => {
      if (!antre) antre = requestAnimationFrame(tulis);
    };
    tulis();
    window.addEventListener("scroll", minta, { passive: true });
    window.addEventListener("resize", minta);
    return () => {
      window.removeEventListener("scroll", minta);
      window.removeEventListener("resize", minta);
      cancelAnimationFrame(antre);
      clearTimeout(berhenti);
    };
  }, []);

  function tekan() {
    buzz([40, 60, 40]);
    klakson();
    setSapa((v) => ({ n: (v.n + 1) % SAPAAN.length, tampil: true }));
    clearTimeout(jeda.current);
    jeda.current = setTimeout(() => setSapa((v) => ({ ...v, tampil: false })), 1800);
  }

  return (
    <div ref={ref} className={s.panggung}>
      <div className={s.langit} aria-hidden="true">
        <span className={s.siang} />
        <span className={s.senja} />
        <span className={s.malam} />
        <span className={s.surya} />
        <span className={s.bulan} />
        <svg className={s.awan} viewBox="0 0 600 120">
          <path d="M40 60a22 22 0 0 1 40-14 28 28 0 0 1 52 8 16 16 0 0 1 2 32H44a14 14 0 0 1-4-26zM330 34a16 16 0 0 1 30-8 20 20 0 0 1 36 6 12 12 0 0 1 2 24H334a11 11 0 0 1-4-22zM500 84a15 15 0 0 1 28-8 18 18 0 0 1 32 6 11 11 0 0 1 2 22h-58a10 10 0 0 1-4-20z" />
        </svg>
        <span className={s.bukit} />
        <span className={s.kota} />
        <span className={s.kotaMalam} />
        <span className={s.pohon} />
        <span className={s.tiraiMalam} />
      </div>
      <div className={s.jalan}>
        <span className={s.aspal} aria-hidden="true">
          <span className={s.marka} />
        </span>
        <Gapura />
        <button type="button" className={s.kendaraan} onClick={tekan} aria-label="Bunyikan klakson skuter">
          <Skuter />
          <span className={s.hati} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
        <p className={s.balon} data-tampil={sapa.tampil || undefined} aria-live="polite">
          {sapa.n >= 0 && SAPAAN[sapa.n]}
        </p>
      </div>
    </div>
  );
}

/** Gerbang janur yang muncul di ujung perjalanan. */
function Gapura() {
  return (
    <svg className={s.gapura} viewBox="0 0 200 190" aria-hidden="true">
      <path d="M22 190V70C22 10 178 10 178 70v120" fill="none" stroke="#8a5a34" strokeWidth="9" />
      <path d="M22 70C22 10 178 10 178 70" fill="none" stroke="#6fae3c" strokeWidth="18" strokeDasharray="5 4" />
      {[22, 48, 74, 100, 126, 152, 178].map((x, i) => {
        const y = [72, 42, 29, 25, 29, 42, 72][i];
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M0 0C-7 14-3 26 0 38C3 26 7 14 0 0ZM0 0C-16 8-18 20-16 30C-8 22-2 14 0 0ZM0 0C16 8 18 20 16 30C8 22 2 14 0 0Z" fill="#e6e36a" />
            <circle r="7" fill={i % 2 ? "#ffffff" : "#ff8fa8"} />
          </g>
        );
      })}
    </svg>
  );
}
