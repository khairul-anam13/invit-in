"use client";

import { useEffect, useState } from "react";
import { COPY, type Lang } from "./copy";
import type { Cx } from "./types";

export type Sisa = { d: number; j: number; m: number; dt: number } | "today" | "past";

function compute(target: number, now: number): Sisa {
  const diff = target - now;
  if (diff <= 0) return diff > -12 * 3600_000 ? "today" : "past";
  const sec = Math.floor(diff / 1000);
  return { d: Math.floor(sec / 86400), j: Math.floor((sec % 86400) / 3600), m: Math.floor((sec % 3600) / 60), dt: sec % 60 };
}

/** Sisa waktu menuju iso, diperbarui tiap detik. null sebelum hidrasi. */
export function useSisa(iso: string): Sisa | null {
  const [parts, setParts] = useState<Sisa | null>(null);
  useEffect(() => {
    const target = Date.parse(iso);
    if (Number.isNaN(target)) return;
    const tick = () => setParts(compute(target, Date.now()));
    const first = requestAnimationFrame(tick);
    const id = setInterval(tick, 1000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, [iso]);
  return parts;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ iso, cx, lang }: { iso: string; cx: Cx; lang: Lang }) {
  const t = COPY[lang];
  const parts = useSisa(iso);

  if (parts === "today") return <p className={cx.countToday}>{t.hariIni}</p>;
  if (parts === "past") return <p className={cx.countToday}>{t.lewat}</p>;

  const cells: [string, string][] = parts
    ? [[String(parts.d), t.hari], [pad(parts.j), t.jam], [pad(parts.m), t.menit], [pad(parts.dt), t.detik]]
    : [["--", t.hari], ["--", t.jam], ["--", t.menit], ["--", t.detik]];

  return (
    <div className={cx.count} role="timer" aria-label={parts ? `${parts.d} ${t.hari} ${parts.j} ${t.jam}` : undefined}>
      {cells.map(([n, l]) => (
        <div key={l} className={cx.countCell}>
          <span className={cx.countNum} aria-hidden="true">{n}</span>
          <span className={cx.countLabel} aria-hidden="true">{l}</span>
        </div>
      ))}
    </div>
  );
}
