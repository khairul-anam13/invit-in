"use client";

import { useState, useTransition } from "react";
import { gantiTema } from "@/app/admin/actions";
import { TEMA } from "@/lib/tema";
import k from "@/components/kelola/kelola.module.css";
import { TemaMiniClient } from "./TemaMiniClient";
import s from "./admin.module.css";

/** Ganti tema undangan. Setiap tema bisa dicoba dulu dengan isi undangan ini lewat ?tema=. */
export function TemaPanel({ id, slug, aktif }: { id: number; slug: string; aktif: string }) {
  const [pending, start] = useTransition();
  const [pesan, setPesan] = useState<string | null>(null);
  return (
    <section className={k.sec} aria-labelledby="tema-judul">
      <h2 id="tema-judul" className={k.secTitle}>
        Tema
      </h2>
      <div className={s.temaGrid} aria-busy={pending}>
        {TEMA.map((t) => (
          <div key={t.id} className={s.temaKartu} data-aktif={t.id === aktif || undefined}>
            <TemaMiniClient t={t} />
            <span className={s.temaNama}>{t.nama}</span>
            <span className={s.temaGaya}>{t.id === aktif ? "Dipakai sekarang" : t.gaya}</span>
            <span className={s.temaAksi}>
              <a href={`/${slug}?tema=${t.id}`} target="_blank" rel="noopener" className={s.temaDemo}>
                Coba
              </a>
              {t.id !== aktif && (
                <button
                  type="button"
                  className={s.temaPakai}
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const res = await gantiTema(id, t.id);
                      setPesan(res.message ?? null);
                    })
                  }
                >
                  Pakai
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
      {pesan && (
        <p className={k.ok} role="status">
          {pesan}
        </p>
      )}
    </section>
  );
}
