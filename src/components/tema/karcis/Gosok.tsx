"use client";

import { useEffect, useRef, useState } from "react";
import { sawurKembang } from "../shared/melati";
import { buzz } from "../shared/store";
import s from "./karcis.module.css";

/**
 * Kartu gosok: tanggal tertutup lapisan merah muda, tamu menggosoknya dengan jari.
 * Tanggal tetap ada di DOM untuk pembaca layar; lapisan hanya hiasan.
 */
export function Gosok({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [terbuka, setTerbuka] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = el.clientWidth;
    const h = el.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#ff8ad1";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let y = 8; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 16; x < w; x += 16) ctx.fillRect(x, y, 3, 3);
    ctx.fillStyle = "#15131a";
    ctx.font = "800 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Gosok di sini", w / 2, h / 2 + 6);
    ctx.globalCompositeOperation = "destination-out";

    let last: { x: number; y: number } | null = null;
    let strokes = 0;
    let done = false;

    const at = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const cleared = () => {
      const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 4 * 24) {
        total++;
        if (data[i] < 40) clear++;
      }
      return clear / total;
    };
    const finish = () => {
      if (done) return;
      done = true;
      setTerbuka(true);
      buzz([10, 40, 10, 40, 30]);
      sawurKembang(40, "konfeti");
    };
    const down = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId);
      last = at(e);
    };
    const move = (e: PointerEvent) => {
      if (!last || done) return;
      const p = at(e);
      ctx.lineWidth = 38;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
      if (++strokes % 12 === 0) {
        buzz(4);
        if (cleared() > 0.45) finish();
      }
    };
    const up = () => {
      last = null;
      if (!done && cleared() > 0.45) finish();
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className={s.gosok}>
      <div ref={wrap} className={s.gosokKartu} data-terbuka={terbuka || undefined}>
        <div className={s.gosokIsi}>{children}</div>
        <canvas ref={canvas} className={s.gosokLapis} aria-hidden="true" />
      </div>
      {!terbuka && (
        <button type="button" className={s.gosokLewati} onClick={() => setTerbuka(true)}>
          Tampilkan tanpa menggosok
        </button>
      )}
    </div>
  );
}
