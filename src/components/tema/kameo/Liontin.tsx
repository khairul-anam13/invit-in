"use client";

import { Suspense } from "react";
import { fotoUrl, type Foto, type Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import { Karangan } from "./Relief";
import s from "./kameo.module.css";

type Props = { guest: Promise<TamuInfo | null>; a: string; b: string; foto?: Foto; musik: Musik };

/** Liontin oval berengsel: tutupnya terbuka, isinya terlihat, lalu layar masuk ke dalamnya. */
export function Liontin({ guest, a, b, foto, musik }: Props) {
  const { phase, open } = useGate({ musik, durasi: 2450 });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.sampulTeks}>
        <p>Undangan untuk</p>
        <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
          <NamaTamu guest={guest} className={s.tamu} />
        </Suspense>
      </div>
      <button type="button" className={s.liontin} onClick={open} aria-label="Buka liontin undangan">
        <span className={s.gantungan} />
        <span className={s.dalam}>
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fotoUrl(foto)} alt="" />
          ) : (
            <span className={s.dalamNama}>
              <span>{a}</span>
              <i>&amp;</i>
              <span>{b}</span>
            </span>
          )}
        </span>
        <span className={s.tutup}>
          <span className={s.tutupDepan}>
            <Karangan />
            <span className={s.monogram}>
              {a.slice(0, 1)}
              <i>&amp;</i>
              {b.slice(0, 1)}
            </span>
          </span>
          <span className={s.tutupBelakang} />
        </span>
      </button>
      <p className={s.sampulTeks}>Ketuk liontin untuk membuka</p>
    </div>
  );
}
