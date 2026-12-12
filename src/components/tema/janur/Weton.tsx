"use client";

import { useEffect, useRef, useState } from "react";
import { DINA, PASARAN, wetonLabel, wetonOf, type Weton as W } from "@/lib/weton";
import { buzz } from "../shared/store";
import s from "./undangan.module.css";

const DINA_ROW = Array.from({ length: DINA.length * 5 }, (_, i) => DINA[i % DINA.length]);
const PASARAN_ROW = Array.from({ length: PASARAN.length * 7 }, (_, i) => PASARAN[i % PASARAN.length]);

type Pos = { dina: number; pasaran: number };

/**
 * Dua baris berputar berlawanan arah: pitung dina dan limang pasaran.
 * Pertama berhenti di weton pawiwahan, lalu tamu bisa memutar ke weton kelahirannya sendiri.
 */
export function Weton({ dina, pasaran }: { dina: string; pasaran: string }) {
  const home: W = {
    dina: DINA.indexOf(dina as (typeof DINA)[number]),
    pasaran: PASARAN.indexOf(pasaran as (typeof PASARAN)[number]),
    neptu: 0,
  };
  const homePos: Pos = { dina: home.dina + 7, pasaran: home.pasaran + 10 };

  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos>({ dina: homePos.dina + 9, pasaran: homePos.pasaran - 6 });
  const [set, setSet] = useState(false);
  const [flip, setFlip] = useState(false);
  const [mine, setMine] = useState<W | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lock = () => {
      setSet(true);
      setPos(homePos);
    };
    if (!("IntersectionObserver" in window)) {
      const id = requestAnimationFrame(lock);
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          lock();
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
    // homePos berasal dari props yang tetap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function spinTo(w: W) {
    const next = !flip;
    setFlip(next);
    setPos({ dina: w.dina + (next ? 21 : 7), pasaran: w.pasaran + (next ? 20 : 10) });
    buzz(8);
  }

  function check(form: FormData) {
    const w = wetonOf(String(form.get("lahir") ?? ""));
    if (!w) {
      setError("Pilih tanggal lahir dulu.");
      return;
    }
    setError(null);
    setMine(w);
    spinTo(w);
  }

  function back() {
    setMine(null);
    spinTo(home);
  }

  return (
    <>
      <div
        ref={ref}
        className={s.weton}
        data-set={set || undefined}
        role="img"
        aria-label={mine ? `Weton panjenengan ${wetonLabel(mine)}` : `Pitung dina lan limang pasaran ketemu ing ${dina} ${pasaran}`}
      >
        <div className={s.wetonWindow} aria-hidden="true" />
        <div className={`${s.wetonRow} ${s.wetonDina}`} style={{ "--i": pos.dina } as React.CSSProperties} aria-hidden="true">
          {DINA_ROW.map((d, i) => (
            <span key={i} data-hit={(set && i === pos.dina) || undefined}>{d}</span>
          ))}
        </div>
        <div className={`${s.wetonRow} ${s.wetonPasaran}`} style={{ "--i": pos.pasaran } as React.CSSProperties} aria-hidden="true">
          {PASARAN_ROW.map((p, i) => (
            <span key={i} data-hit={(set && i === pos.pasaran) || undefined}>{p}</span>
          ))}
        </div>
      </div>

      <div className={s.inner}>
        {mine ? (
          <div className={s.wetonResult} key={`${mine.dina}-${mine.pasaran}-${flip}`} aria-live="polite">
            <p className={s.wetonResultMain}>
              Weton panjenengan <b>{wetonLabel(mine)}</b>, neptu {mine.neptu}.
            </p>
            <button type="button" className={s.textButton} onClick={back}>
              Wangsul dhateng {dina} {pasaran}
            </button>
          </div>
        ) : (
          <form className={s.wetonForm} action={check}>
            <label className={s.wetonLabel} htmlFor="lahir">
              Penasaran weton panjenengan? Pilih tanggal lahir.
            </label>
            <div className={s.wetonInputs}>
              <input id="lahir" name="lahir" type="date" min="1920-01-01" max="2026-12-31" className={s.dateInput} />
              <button type="submit" className={s.pillJanur}>Puter</button>
            </div>
            {error && <p className={s.wetonError} role="alert">{error}</p>}
          </form>
        )}
      </div>
    </>
  );
}
