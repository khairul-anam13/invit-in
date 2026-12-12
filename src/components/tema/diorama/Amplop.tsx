"use client";

import { Suspense } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import { requestTiltPermission } from "../shared/tilt";
import type { TamuInfo } from "../shared/types";
import s from "./diorama.module.css";

type Props = { guest: Promise<TamuInfo | null>; a: string; b: string; musik: Musik };

/**
 * Amplop 3D. Segel ditekan, tutup amplop berayun ke belakang, kartu naik keluar,
 * lalu kartu mendekat ke layar dan diorama di baliknya berdiri.
 */
export function Amplop({ guest, a, b, musik }: Props) {
  const { phase, open } = useGate({ musik, durasi: 2100, onOpen: requestTiltPermission });
  if (phase === "ilang") return null;
  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.meja}>
        <div className={s.amplop}>
          <div className={s.amplopBelakang} />
          <div className={s.kartuDalam}>
            <p className={s.kartuDalamKecil}>Undangan pernikahan</p>
            <p className={s.kartuDalamNama}>
              {a} &amp; {b}
            </p>
          </div>
          <div className={s.amplopDepan} />
          <div className={s.tutup} />
          <button type="button" className={s.segel} onClick={open} aria-label="Buka amplop undangan">
            {a.slice(0, 1)}
            {b.slice(0, 1)}
          </button>
        </div>
        <div className={s.alamatAmplop}>
          <p className={s.kecil}>Kepada</p>
          <Suspense fallback={<p className={s.tamu}>&nbsp;</p>}>
            <NamaTamu guest={guest} className={s.tamu} />
          </Suspense>
          <p className={s.ketuk}>Ketuk segel untuk membuka</p>
        </div>
      </div>
    </div>
  );
}
