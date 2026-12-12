"use client";

import { useState } from "react";
import { buzz } from "../shared/store";
import s from "./undangan.module.css";

/** Ubin aksara Jawa yang bisa dibalik untuk melihat cara bacanya. */
export function AksaraFlip({ aksara, latin }: { aksara: string; latin: string }) {
  const [back, setBack] = useState(false);
  return (
    <button
      type="button"
      className={s.flip}
      data-back={back || undefined}
      onClick={() => {
        setBack((b) => !b);
        buzz(6);
      }}
      aria-label={`Aksara Jawa untuk ${latin}. Ketuk untuk membalik.`}
    >
      <span className={s.flipInner}>
        <span className={s.flipFront} lang="jv-Java">{aksara}</span>
        <span className={s.flipBack}>
          <span className={s.flipLatin}>{latin}</span>
          <span className={s.flipNote}>maos: {latin.toLowerCase()}</span>
        </span>
      </span>
    </button>
  );
}
