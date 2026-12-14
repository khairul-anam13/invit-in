"use client";

import { useEffect, useRef, useState } from "react";
import { sawurKembang } from "../shared/melati";
import { buzz } from "../shared/store";
import { HATI, POT, PRIA, PRIA_LARI, WANITA, urai } from "./peta";
import s from "./piksel.module.css";

const LEBAR = 180;
const TINGGI = 120;
const LANTAI = 98;
const TARGET = 7;

type Benda = { jenis: "hati" | "pot"; x: number; y: number; kena?: boolean };
type Dunia = {
  y: number;
  vy: number;
  lompatan: number;
  jarak: number;
  sampai: number;
  benda: Benda[];
  hati: number;
  oleng: number;
  wanitaX: number | null;
};

const baru = (): Dunia => ({
  y: 0,
  vy: 0,
  lompatan: 0,
  jarak: 0,
  sampai: 90,
  benda: [],
  hati: 0,
  oleng: 0,
  wanitaX: null,
});

function cetak(peta: string[]) {
  const { w, h, kotak } = urai(peta);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) {
    for (const k of kotak) {
      g.fillStyle = k.c;
      g.fillRect(k.x, k.y, k.w, 1);
    }
  }
  return c;
}

/**
 * Permainan lompat sekitar 20 detik. Kumpulkan tujuh hati dan mempelai bertemu. Menabrak pot hanya
 * membuat oleng, tidak ada kalah. Gambar berhenti saat kanvas tidak terlihat.
 */
export function Permainan({ a, b }: { a: string; b: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const dunia = useRef<Dunia>(baru());
  const [tahap, setTahap] = useState<"siap" | "main" | "menang">("siap");
  const [hati, setHati] = useState(0);

  useEffect(() => {
    const el = kanvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const gambar = {
      pria: cetak(PRIA),
      lari: cetak(PRIA_LARI),
      wanita: cetak(WANITA),
      hati: cetak(HATI),
      pot: cetak(POT),
    };
    let raf = 0;
    let lalu = 0;
    let terlihat = true;

    function lukis(d: Dunia) {
      if (!g) return;
      g.fillStyle = "#bfeee6";
      g.fillRect(0, 0, LEBAR, TINGGI);
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 3; i++) {
        const x = Math.round(((i * 85 - d.jarak * 0.15) % 255) + 255) % 255;
        const y = 14 + i * 13;
        g.fillRect(x - 40, y, 30, 6);
        g.fillRect(x - 34, y - 4, 16, 4);
      }
      g.fillStyle = "#8fdcc4";
      for (let i = 0; i < 6; i++) {
        const x = Math.round((((i * 46 - d.jarak * 0.35) % 276) + 276) % 276) - 46;
        g.fillRect(x, 76, 40, 24);
        g.fillRect(x + 6, 70, 28, 6);
        g.fillRect(x + 12, 65, 16, 5);
      }
      g.fillStyle = "#3f9f73";
      g.fillRect(0, LANTAI, LEBAR, 4);
      g.fillStyle = "#d9744a";
      g.fillRect(0, LANTAI + 4, LEBAR, TINGGI);
      g.fillStyle = "#b65a36";
      for (let i = 0; i < 14; i++) {
        const x = Math.round((((i * 16 - d.jarak) % 224) + 224) % 224) - 16;
        g.fillRect(x, LANTAI + (i % 2 ? 9 : 15), 7, 3);
      }
      for (const o of d.benda) {
        if (o.jenis === "hati" && o.kena) continue;
        g.drawImage(gambar[o.jenis], Math.round(o.x), Math.round(o.y));
      }
      if (d.wanitaX !== null) g.drawImage(gambar.wanita, Math.round(d.wanitaX), LANTAI - 17);
      if (d.oleng <= 0 || Math.floor(d.oleng * 12) % 2) {
        const melangkah = d.y === 0 && Math.floor(d.jarak / 7) % 2 === 1;
        g.drawImage(melangkah ? gambar.lari : gambar.pria, 26, Math.round(LANTAI - 17 - d.y));
      }
    }

    function langkah(d: Dunia, dt: number) {
      d.vy -= 520 * dt;
      d.y = Math.max(0, d.y + d.vy * dt);
      if (d.y === 0) {
        d.vy = 0;
        d.lompatan = 0;
      }
      d.oleng = Math.max(0, d.oleng - dt);
      const maju = (d.oleng > 0 ? 36 : 78) * dt;
      d.jarak += maju;

      if (d.hati >= TARGET) {
        d.wanitaX = (d.wanitaX ?? LEBAR + 10) - maju;
      } else if (d.jarak > d.sampai) {
        d.sampai = d.jarak + 62 + Math.random() * 34;
        const pot = Math.random() < 0.45;
        if (pot) d.benda.push({ jenis: "pot", x: LEBAR, y: LANTAI - 8 });
        d.benda.push({ jenis: "hati", x: LEBAR + (pot ? 0 : 12), y: LANTAI - (pot || Math.random() < 0.5 ? 46 : 24) });
      }
      for (const o of d.benda) {
        o.x -= maju;
        if (o.kena) continue;
        const atas = LANTAI - 17 - d.y;
        const bentur = o.x < 37 && o.x + 9 > 28 && o.y < atas + 17 && o.y + 8 > atas;
        if (!bentur) continue;
        o.kena = true;
        if (o.jenis === "hati") {
          d.hati++;
          buzz(12);
          setHati(d.hati);
        } else {
          d.oleng = 0.7;
          buzz([30, 30, 30]);
        }
      }
      d.benda = d.benda.filter((o) => o.x > -12);
    }

    function putar(t: number) {
      raf = 0;
      const d = dunia.current;
      const dt = Math.min(0.033, lalu ? (t - lalu) / 1000 : 0);
      lalu = t;
      langkah(d, dt);
      lukis(d);
      if (d.wanitaX !== null && d.wanitaX <= 41 && d.y === 0) {
        g?.drawImage(gambar.hati, 34, LANTAI - 34);
        setTahap("menang");
        buzz([20, 50, 20, 50, 80]);
        sawurKembang(36, "piksel");
        return;
      }
      if (terlihat) raf = requestAnimationFrame(putar);
    }

    if (tahap !== "main") {
      if (tahap === "siap") lukis(dunia.current);
      return;
    }
    const mata = new IntersectionObserver(([e]) => {
      terlihat = e.isIntersecting;
      if (terlihat && !raf) {
        lalu = 0;
        raf = requestAnimationFrame(putar);
      }
    });
    mata.observe(el);
    return () => {
      mata.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [tahap]);

  function mulai() {
    dunia.current = baru();
    setHati(0);
    setTahap("main");
  }

  function lompat() {
    const d = dunia.current;
    if (d.lompatan >= 2) return;
    d.lompatan++;
    d.vy = d.lompatan === 1 ? 190 : 160;
  }

  return (
    <div className={s.gim}>
      <p className={s.gimSkor} role="status">
        {tahap === "menang" ? `${a} dan ${b} bertemu!` : `Hati ${hati} dari ${TARGET}`}
      </p>
      <div className={s.gimLayar}>
        <canvas ref={kanvas} width={LEBAR} height={TINGGI} aria-hidden="true" />
        {tahap === "main" ? (
          <button
            type="button"
            className={s.gimSentuh}
            aria-label="Lompat"
            onPointerDown={lompat}
            onKeyDown={(e) => {
              if (e.key !== " " && e.key !== "Enter") return;
              e.preventDefault();
              if (!e.repeat) lompat();
            }}
          />
        ) : (
          <button type="button" className={s.mulai} onClick={mulai}>
            {tahap === "siap" ? "Main" : "Main lagi"}
          </button>
        )}
      </div>
      <p className={s.gimKet}>
        {tahap === "menang"
          ? "Terima kasih sudah mengantar. Sampai jumpa di acara yang sebenarnya."
          : `Ketuk layar untuk melompat, dua kali untuk lebih tinggi. Kumpulkan hati sampai ${a} bertemu ${b}.`}
      </p>
    </div>
  );
}
