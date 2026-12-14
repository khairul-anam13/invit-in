"use client";

import { useState, type ReactNode } from "react";
import { buzz } from "../shared/store";
import s from "./piksel.module.css";

/** Tokoh yang melompat dan mengeluarkan hati saat diketuk. */
export function Lompat({ nama, hati, children }: { nama: string; hati: ReactNode; children: ReactNode }) {
  const [n, setN] = useState(0);
  return (
    <button
      type="button"
      className={s.tokoh}
      aria-label={`Ketuk ${nama}`}
      onClick={() => {
        buzz(10);
        setN((v) => v + 1);
      }}
    >
      <span key={n} data-lompat={n > 0 || undefined}>
        {children}
        {n > 0 && <span className={s.tokohHati}>{hati}</span>}
      </span>
    </button>
  );
}
