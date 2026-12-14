"use client";

import { Suspense } from "react";
import { fotoUrl, type Foto, type Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import s from "./klise.module.css";

const BILAH = ["#23272b", "#1b1f22", "#2a2f33", "#1f2326", "#272b2f", "#1a1d20", "#2c3135", "#202427"];

/** Jendela bidik kamera: tekan rana, fokus mengunci, bilah diafragma menutup, lalu foto utama terbuka. */
export function Rana({ guest, foto, a, b, musik }: { guest: Promise<TamuInfo | null>; foto?: Foto; a: string; b: string; musik: Musik }) {
  const { phase, open } = useGate({ musik, durasi: 1600 });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.bidik}>
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fotoUrl(foto, true)} alt="" className={s.bidikFoto} />
        ) : (
          <span className={s.bidikInisial} aria-hidden="true">
            {a.slice(0, 1)}
            {b.slice(0, 1)}
          </span>
        )}
        <div className={s.bidikTeks}>
          <p>Untuk</p>
          <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
            <NamaTamu guest={guest} className={s.tamu} />
          </Suspense>
        </div>
        <span className={s.fokus} aria-hidden="true" />
        <div className={s.kendali}>
          <p>
            {a} dan {b} sudah siap difoto. Tekan rananya.
          </p>
          <button type="button" className={s.tombolRana} onClick={open} aria-label="Tekan rana untuk membuka undangan">
            <span />
          </button>
        </div>
      </div>
      <svg className={s.diafragma} viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {BILAH.map((c, i) => (
          <g key={c} transform={`rotate(${i * 45})`}>
            <path d="M-70 0H420V-420H-70Z" fill={c} stroke="#0c0e10" strokeWidth="0.8" />
          </g>
        ))}
      </svg>
      <span className={s.kilat} aria-hidden="true" />
    </div>
  );
}
