"use client";

import { Suspense, use } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import type { TamuInfo } from "../shared/types";
import { Janur } from "./Janur";
import s from "./undangan.module.css";

type Props = {
  guest: Promise<TamuInfo | null>;
  wanita: string;
  pria: string;
  tanggal: string;
  musik: Musik;
};

/**
 * Regol: dua daun pintu menutup layar. Nama panggilan pengantin ada di masing-masing daun,
 * tamu menekan "Buka" lalu kedua daun berayun terbuka ke arah luar.
 */
export function Gerbang({ guest, wanita, pria, tanggal, musik }: Props) {
  const { phase, open } = useGate({
    musik,
    durasi: 1900,
    onOpen: () => document.getElementById("undangan")?.setAttribute("data-regol", "bukak"),
  });

  if (phase === "ilang") return null;

  const art = (
    <div className={s.doorArt}>
      <Janur className={s.doorJanur} />
      <div className={s.doorCenter}>
        <p className={s.doorKicker}>Pawiwahan</p>
        <p className={s.doorNames}>
          <span>{wanita}</span>
          <span>{pria}</span>
        </p>
        <p className={s.doorDate}>{tanggal}</p>
      </div>
      <div className={s.doorGuest}>
        <p className={s.doorKagem}>Kagem</p>
        <Suspense fallback={<p className={s.doorGuestName}>&nbsp;</p>}>
          <NamaTamu guest={guest} />
        </Suspense>
      </div>
    </div>
  );

  return (
    <div className={s.gerbang} data-gerbang="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={`${s.door} ${s.doorKiwa}`}>
        {art}
        <span className={s.doorPanel} aria-hidden="true" />
      </div>
      <div className={`${s.door} ${s.doorTengen}`} aria-hidden="true">
        {art}
        <span className={s.doorPanel} />
      </div>
      <button type="button" className={s.knob} onClick={open}>
        <span className={s.knobRing} aria-hidden="true" />
        <span className={s.knobText}>Buka undangan</span>
      </button>
    </div>
  );
}

function NamaTamu({ guest }: { guest: Promise<TamuInfo | null> }) {
  const g = use(guest);
  return <p className={s.doorGuestName}>{g?.name || "Bapak/Ibu/Saudara/i"}</p>;
}
