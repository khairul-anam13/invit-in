"use client";

import { Suspense } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import { Simpul } from "./Simpul";
import s from "./mizuhiki.module.css";

/** Amplop shugi-bukuro: tamu melepas simpul tali, lalu dua lipatan kertas membuka ke samping. */
export function Amplop({ guest, a, b, musik }: { guest: Promise<TamuInfo | null>; a: string; b: string; musik: Musik }) {
  const { phase, open } = useGate({ musik, durasi: 2200 });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <span className={`${s.lipat} ${s.lipatKanan}`} aria-hidden="true" />
      <span className={`${s.lipat} ${s.lipatKiri}`} aria-hidden="true" />
      <div className={s.sampulAtas}>
        <p>Untuk</p>
        <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
          <NamaTamu guest={guest} className={s.tamu} />
        </Suspense>
      </div>
      <button type="button" className={s.lepas} onClick={open} aria-label="Lepas simpul untuk membuka undangan">
        <Simpul />
      </button>
      <div className={s.sampulBawah}>
        <p className={s.sampulNama}>
          {a} &amp; {b}
        </p>
        <p>Ketuk simpul untuk melepasnya</p>
      </div>
    </div>
  );
}
