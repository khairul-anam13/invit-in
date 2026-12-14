"use client";

import { Suspense } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import { Skuter } from "./Skuter";
import s from "./boncengan.module.css";

/** Sampul: tamu menyalakan skuter, lalu skuter melaju sambil menyapu sampul ke samping. */
export function Garasi({ guest, a, b, musik }: { guest: Promise<TamuInfo | null>; a: string; b: string; musik: Musik }) {
  const { phase, open } = useGate({ musik, durasi: 2000 });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.tirai}>
        <div className={s.tiraiTeks}>
          <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
            <NamaTamu guest={guest} className={s.tamu} />
          </Suspense>
          <p className={s.ajak}>
            {a} dan {b} mau menikah. Ikut kami ke sana?
          </p>
        </div>
        <button type="button" className={s.starter} onClick={open}>
          Nyalakan mesin
        </button>
        <span className={s.lantai} />
      </div>
      <Skuter className={s.skuterSampul} />
    </div>
  );
}
