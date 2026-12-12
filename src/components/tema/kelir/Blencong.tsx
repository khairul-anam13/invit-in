"use client";

import { Suspense } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import { requestTiltPermission } from "../shared/tilt";
import type { TamuInfo } from "../shared/types";
import { GununganSvg } from "./GununganSvg";
import s from "./kelir.module.css";

type Props = { guest: Promise<TamuInfo | null>; a: string; b: string; musik: Musik };

/**
 * Pembuka pagelaran: kelir masih gelap, gunungan berdiri di tengah.
 * Tamu mengetuk gunungan, gunungan berputar keluar layar seperti dimainkan dalang, blencong menyala.
 */
export function Blencong({ guest, a, b, musik }: Props) {
  const { phase, open } = useGate({ musik, durasi: 2300, onOpen: requestTiltPermission });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.sampulCahaya} aria-hidden="true" />
      <div className={s.sampulAtas}>
        <p className={s.sampulKecil}>Undangan pernikahan</p>
        <p className={s.sampulNama}>
          {a} &amp; {b}
        </p>
      </div>
      <button type="button" className={s.kayonTombol} onClick={open} aria-label="Mulai, buka undangan">
        <GununganSvg className={s.kayon} />
      </button>
      <div className={s.sampulBawah}>
        <p className={s.sampulKecil}>Kagem</p>
        <Suspense fallback={<p className={s.sampulTamu}>&nbsp;</p>}>
          <NamaTamu guest={guest} className={s.sampulTamu} />
        </Suspense>
        <p className={s.sampulPetunjuk}>Ketuk gunungan untuk memulai</p>
      </div>
    </div>
  );
}
