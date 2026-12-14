"use client";

import { Suspense } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import { Sprite } from "./Sprite";
import { HATI, PRIA, WANITA } from "./peta";
import s from "./piksel.module.css";

/** Layar judul gim. Saat mulai, gambar menutup seperti iris lalu layar runtuh per kolom. */
export function LayarJudul({ guest, a, b, musik }: { guest: Promise<TamuInfo | null>; a: string; b: string; musik: Musik }) {
  const { phase, open } = useGate({ musik, durasi: 1900 });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.runtuh} aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${0.85 + ((i * 5) % 8) * 0.055}s` }} />
        ))}
      </div>
      <div className={s.judul}>
        <div className={s.judulAtas}>
          <p className={s.judulNama}>
            <span>{a}</span>
            <Sprite peta={HATI} className={s.judulHati} />
            <span>{b}</span>
          </p>
          <div className={s.pemain1}>
            <p>Pemain berikutnya</p>
            <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
              <NamaTamu guest={guest} className={s.tamu} />
            </Suspense>
          </div>
        </div>
        <button type="button" className={s.mulai} onClick={open}>
          Mulai
        </button>
        <div className={s.tanah}>
          <Sprite peta={PRIA} />
          <Sprite peta={WANITA} />
        </div>
      </div>
    </div>
  );
}
