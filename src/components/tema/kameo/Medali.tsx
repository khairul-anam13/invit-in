"use client";

import { useState } from "react";
import { fotoUrl, type Foto } from "@/lib/konten";
import { buzz } from "../shared/store";
import { Karangan } from "./Relief";
import s from "./kameo.module.css";

/** Medali inisial yang bisa dibalik untuk melihat foto. Tanpa foto, medali diam saja. */
export function Medali({ nama, foto }: { nama: string; foto?: Foto }) {
  const [balik, setBalik] = useState(false);
  const depan = (
    <span className={s.medaliDepan}>
      <Karangan />
      <span className={s.medaliHuruf}>{nama.slice(0, 1)}</span>
    </span>
  );
  if (!foto) {
    return (
      <span className={s.medali} aria-hidden="true">
        {depan}
      </span>
    );
  }
  return (
    <button
      type="button"
      className={s.medali}
      data-balik={balik || undefined}
      aria-pressed={balik}
      aria-label={`Balik medali ${nama} untuk melihat foto`}
      onClick={() => {
        buzz(10);
        setBalik((v) => !v);
      }}
    >
      <span className={s.medaliPutar}>
        {depan}
        <span className={s.medaliBelakang}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fotoUrl(foto, true)} alt="" loading="lazy" />
        </span>
      </span>
      <span className={s.medaliPetunjuk}>{balik ? "Balik lagi" : "Balik untuk foto"}</span>
    </button>
  );
}
