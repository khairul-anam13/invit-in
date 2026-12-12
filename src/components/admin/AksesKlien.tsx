"use client";

import { useState, useTransition } from "react";
import { resetSandi } from "@/app/admin/actions";
import { waLink } from "@/lib/message";
import k from "@/components/kelola/kelola.module.css";
import s from "./admin.module.css";

type Props = { id: number; slug: string; base: string; clientName: string; clientPhone: string | null; pasangan: string; adaSandi: boolean };

/** Akses klien ke panel kelola: buat sandi baru lalu kirim lewat WhatsApp dari HP pemilik. */
export function AksesKlien({ id, slug, base, clientName, clientPhone, pasangan, adaSandi }: Props) {
  const [pending, start] = useTransition();
  const [sandi, setSandi] = useState<string | null>(null);

  const pesan = sandi
    ? [
        `Halo ${clientName || "Kak"}, undangan digital ${pasangan} sudah siap.`,
        "",
        `Lihat undangan: ${base}/${slug}`,
        "",
        "Untuk mengisi data, mengatur daftar tamu, dan mengirim undangan:",
        `${base}/kelola/masuk`,
        `Alamat undangan: ${slug}`,
        `Kata sandi: ${sandi}`,
      ].join("\n")
    : "";

  return (
    <section className={k.sec} aria-labelledby="akses-judul">
      <h2 id="akses-judul" className={k.secTitle}>
        Akses klien
      </h2>
      <p>
        Klien masuk di <b>{base}/kelola/masuk</b> dengan alamat undangan <b>{slug}</b>.{" "}
        {adaSandi ? "Kata sandi sudah dibuat." : "Kata sandi belum dibuat."}
      </p>
      {sandi ? (
        <div className={s.sukses} role="status">
          <p>
            Kata sandi baru: <b className={k.code}>{sandi}</b>
          </p>
          <p className={`${k.small} ${k.muted}`}>Sandi lama tidak berlaku lagi. Catat atau kirim sekarang.</p>
          <div className={s.tombolBaris}>
            <a className={k.btn} data-wa="" href={waLink(clientPhone, pesan)} target="_blank" rel="noopener noreferrer">
              Kirim ke klien lewat WhatsApp
            </a>
            <button
              type="button"
              className={k.btnGhost}
              onClick={() => navigator.clipboard?.writeText(pesan).catch(() => window.prompt("Salin pesan:", pesan))}
            >
              Salin pesan
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={k.btnGhost}
          disabled={pending}
          onClick={() => {
            if (adaSandi && !window.confirm("Buat kata sandi baru? Klien perlu sandi baru untuk masuk.")) return;
            start(async () => {
              const res = await resetSandi(id);
              if (res.password) setSandi(res.password);
            });
          }}
        >
          {pending ? "Membuat…" : adaSandi ? "Buat kata sandi baru" : "Buat kata sandi"}
        </button>
      )}
    </section>
  );
}
