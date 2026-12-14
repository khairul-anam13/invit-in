"use client";

import { useRef, useState, useTransition } from "react";
import { hapusFoto, jadikanFotoUtama, tambahFoto } from "@/app/kelola/actions";
import { fotoUrl, MAKS_FOTO, type Foto } from "@/lib/konten";
import s from "./kelola.module.css";

/** Perkecil di peramban supaya unggahan ringan dan tamu tidak mengunduh foto asli. */
async function perkecil(gambar: ImageBitmap, sisi: number, mutu: number): Promise<Blob> {
  const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
  const c = document.createElement("canvas");
  c.width = Math.round(gambar.width * skala);
  c.height = Math.round(gambar.height * skala);
  c.getContext("2d")!.drawImage(gambar, 0, 0, c.width, c.height);
  return new Promise((ok, gagal) =>
    c.toBlob((b) => (b ? ok(b) : gagal(new Error("Foto tidak bisa diproses."))), "image/jpeg", mutu),
  );
}

async function siapkan(file: File): Promise<FormData> {
  const gambar = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} tidak bisa dibaca. Pakai foto JPEG atau PNG.`);
  });
  let besar = await perkecil(gambar, 1500, 0.82);
  if (besar.size > 700_000) besar = await perkecil(gambar, 1300, 0.65);
  const kecil = await perkecil(gambar, 560, 0.75);
  const form = new FormData();
  form.set("besar", besar, "besar.jpg");
  form.set("kecil", kecil, "kecil.jpg");
  form.set("w", String(gambar.width));
  form.set("h", String(gambar.height));
  gambar.close();
  return form;
}

export function FotoEditor({ inv, foto, dipakai }: { inv: string; foto: Foto[]; dipakai: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  const [pending, start] = useTransition();
  const sisa = MAKS_FOTO - foto.length;

  function unggah(files: File[]) {
    start(async () => {
      let masuk = 0;
      try {
        for (const f of files.slice(0, sisa)) {
          setPesan({ ok: true, teks: `Mengunggah ${masuk + 1} dari ${Math.min(files.length, sisa)}…` });
          const res = await tambahFoto(inv, await siapkan(f));
          if (res.status === "error") throw new Error(res.message);
          masuk++;
        }
        const lebih = files.length - masuk;
        setPesan({ ok: true, teks: `${masuk} foto tersimpan.${lebih > 0 ? ` ${lebih} foto dilewati karena batasnya ${MAKS_FOTO}.` : ""}` });
      } catch (e) {
        setPesan({ ok: false, teks: `${e instanceof Error ? e.message : "Unggahan gagal."} ${masuk} foto sudah tersimpan.` });
      }
    });
  }

  return (
    <section className={`${s.sec} ${s.fotoSec}`} aria-labelledby="foto-judul">
      <h2 id="foto-judul" className={s.secTitle}>
        Foto
      </h2>
      <p className={`${s.small} ${s.muted}`}>
        {dipakai ? "Tema ini menampilkan foto Anda." : "Tema yang dipakai sekarang tidak menampilkan foto. Foto tampil di tema Klise dan Kameo."}{" "}
        Maksimal {MAKS_FOTO} foto. Foto utama tampil paling besar di pembuka.
      </p>
      {foto.length > 0 && (
        <ul className={s.fotoGrid}>
          {foto.map((f, i) => (
            <li key={f.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fotoUrl(f, true)} alt={`Foto ${i + 1}`} loading="lazy" />
              {i === 0 ? (
                <span className={s.fotoUtama}>Foto utama</span>
              ) : (
                <button type="button" disabled={pending} onClick={() => start(() => jadikanFotoUtama(inv, f.id))}>
                  Jadikan utama
                </button>
              )}
              <button
                type="button"
                className={s.fotoHapus}
                disabled={pending}
                onClick={() => {
                  if (window.confirm(`Hapus foto ${i + 1}?`)) start(() => hapusFoto(inv, f.id));
                }}
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) unggah(files);
        }}
      />
      <div className={s.inline}>
        <button type="button" className={s.btnGhost} disabled={pending || sisa <= 0} onClick={() => input.current?.click()}>
          {pending ? "Memproses…" : "Tambah foto"}
        </button>
        {pesan && (
          <p className={pesan.ok ? s.ok : s.err} role="status">
            {pesan.teks}
          </p>
        )}
      </div>
    </section>
  );
}
