"use client";

import { Suspense, useRef, useState } from "react";
import type { Musik } from "@/lib/konten";
import { useGate } from "../shared/gate";
import { NamaTamu } from "../shared/NamaTamu";
import type { TamuInfo } from "../shared/types";
import s from "./karcis.module.css";

type Props = { guest: Promise<TamuInfo | null>; a: string; b: string; tanggal: string; musik: Musik };

/**
 * Sampul berbentuk karcis. Tamu menarik sobekan ke bawah (atau mengetuknya) untuk masuk.
 * Sobekan benar-benar terlepas baru saat jari diangkat, karena iOS hanya mengizinkan suara dari ketukan.
 */
export function Sobek({ guest, a, b, tanggal, musik }: Props) {
  const { phase, open } = useGate({ musik, durasi: 1150 });
  const [tarik, setTarik] = useState(0);
  const drag = useRef<{ y: number; id: number; moved: boolean } | null>(null);
  const batal = useRef(false);

  if (phase === "ilang") return null;

  return (
    <div className={s.sampul} data-sampul="" data-phase={phase} role="dialog" aria-modal="true" aria-label="Sampul undangan">
      <div className={s.karcis}>
        <div className={s.badan}>
          <p className={s.karcisKecil}>Karcis masuk</p>
          <p className={s.karcisNama}>
            <span>{a}</span>
            <span className={s.plus} aria-hidden="true">+</span>
            <span>{b}</span>
          </p>
          <p className={s.karcisTanggal}>{tanggal}</p>
          <div className={s.karcisUntuk}>
            <p className={s.karcisKecil}>Atas nama</p>
            <Suspense fallback={<p className={s.karcisTamu}>&nbsp;</p>}>
              <NamaTamu guest={guest} className={s.karcisTamu} />
            </Suspense>
          </div>
        </div>
        <button
          type="button"
          className={s.stub}
          style={{ "--tarik": tarik } as React.CSSProperties}
          data-tarik={tarik > 0 || undefined}
          onPointerDown={(e) => {
            if (phase !== "tutup") return;
            drag.current = { y: e.clientY, id: e.pointerId, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            const dy = Math.max(0, e.clientY - d.y);
            if (dy > 6) d.moved = true;
            setTarik(Math.min(dy, 160));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            // Tarikan pendek: sobekan kembali, klik yang menyusul diabaikan.
            batal.current = Boolean(d?.moved) && tarik < 55;
            if (batal.current) setTarik(0);
          }}
          onPointerCancel={() => {
            drag.current = null;
            setTarik(0);
          }}
          onClick={() => {
            if (batal.current) {
              batal.current = false;
              return;
            }
            open();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className={s.gunting}>
            <path d="M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.1 7.9 20 20M8.1 16.1 20 4" />
          </svg>
          <span>Tarik ke bawah untuk masuk</span>
        </button>
      </div>
    </div>
  );
}
