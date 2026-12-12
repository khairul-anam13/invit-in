"use client";

import { Suspense } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import s from "./surat.module.css";

/** Sampul polos: nama pasangan, nama tamu, satu tombol. Sampul terangkat ke atas saat dibuka. */
export function Sampul({ guest, a, b, musik }: { guest: Promise<TamuInfo | null>; a: string; b: string; musik: Musik }) {
  const { phase, open } = useGate({ musik, durasi: 950 });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.sampulIsi}>
        <p className={s.kecil}>Undangan pernikahan</p>
        <p className={s.sampulNama}>
          {a}
          <span className={s.dan}>dan</span>
          {b}
        </p>
        <div className={s.kepada}>
          <p className={s.kecil}>Kepada</p>
          <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
            <NamaTamu guest={guest} className={s.tamu} />
          </Suspense>
        </div>
        <button type="button" className={s.buka} onClick={open}>
          Buka undangan
        </button>
      </div>
    </div>
  );
}
