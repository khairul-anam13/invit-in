"use client";

import { useRef, useState } from "react";
import { fotoUrl, type Foto } from "@/lib/konten";
import { buzz } from "../shared/store";
import s from "./klise.module.css";

/** Bagi foto jadi potongan film berisi 2 atau 3 bingkai, tanpa menyisakan satu bingkai sendirian. */
function potong(n: number): number[] {
  if (n <= 3) return [n];
  const baris = Array<number>(Math.floor(n / 3)).fill(3);
  if (n % 3 === 2) baris.push(2);
  if (n % 3 === 1) baris.splice(-1, 1, 2, 2);
  return baris;
}

/** Lembar kontak: semua foto berjajar seperti potongan film. Ketuk satu untuk memperbesar, lalu geser. */
export function LembarKontak({ foto, nama }: { foto: Foto[]; nama: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const rel = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(0);
  const [muat, setMuat] = useState(false);

  const baris = potong(foto.length).reduce<{ f: Foto; i: number }[][]>((hasil, jumlah) => {
    const mulai = hasil.reduce((t, r) => t + r.length, 0);
    return [...hasil, foto.slice(mulai, mulai + jumlah).map((f, j) => ({ f, i: mulai + j }))];
  }, []);

  function buka(i: number) {
    buzz(10);
    setMuat(true);
    setAktif(i);
    dialog.current?.showModal();
    requestAnimationFrame(() => {
      const r = rel.current;
      r?.scrollTo({ left: i * r.clientWidth, behavior: "instant" });
    });
  }

  function geser(arah: number) {
    const r = rel.current;
    r?.scrollBy({ left: arah * r.clientWidth, behavior: "smooth" });
  }

  return (
    <>
      <div className={s.lembar}>
        {baris.map((b, n) => (
          <div key={n} className={s.film}>
            {b.map(({ f, i }) => (
              <button
                key={f.id}
                type="button"
                className={s.bingkai}
                style={{ flexGrow: f.w / f.h }}
                onClick={() => buka(i)}
                aria-label={`Perbesar foto ${i + 1} dari ${foto.length}`}
              >
                <span style={{ aspectRatio: `${f.w} / ${f.h}` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fotoUrl(f, true)} alt="" loading="lazy" />
                </span>
                {i === 0 && (
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M70 6C38-4 4 18 5 52s34 48 60 41 34-38 28-60S64 4 40 9" pathLength={1} />
                  </svg>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>

      <dialog ref={dialog} className={s.perbesar} aria-label={`Foto ${nama}`}>
        <div
          ref={rel}
          className={s.rel}
          onScroll={(e) => setAktif(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        >
          {muat &&
            foto.map((f, i) => (
              <div key={f.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={Math.abs(i - aktif) <= 1 ? fotoUrl(f) : fotoUrl(f, true)}
                  width={f.w}
                  height={f.h}
                  alt={`Foto ${i + 1} ${nama}`}
                />
              </div>
            ))}
        </div>
        <div className={s.perbesarBawah}>
          <button type="button" onClick={() => geser(-1)} disabled={aktif <= 0}>
            Sebelumnya
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Tutup
          </button>
          <button type="button" onClick={() => geser(1)} disabled={aktif >= foto.length - 1}>
            Berikutnya
          </button>
        </div>
      </dialog>
    </>
  );
}
