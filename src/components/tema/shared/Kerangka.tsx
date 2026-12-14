import { Suspense, type CSSProperties, type ReactNode } from "react";
import { formatTanggal, namaHari, tanggalUtama, type Konten } from "@/lib/konten";
import { Beacon } from "./Beacon";
import { MusicButton } from "./MusicButton";
import { Ucapan } from "./Ucapan";
import type { Rupa } from "./melati";
import type { Cx, TemaProps } from "./types";

/** Elemen akar tema: warna aksen klien, jalan masuk tanpa JavaScript, tombol musik, dan pencatat dibuka. */
export function Kerangka({ k, inv, invId, guest, cx, className, aksen, children }: TemaProps & {
  cx: Cx;
  className: string;
  /** Nama variabel CSS yang diganti warna aksen pilihan klien. */
  aksen: string;
  children: ReactNode;
}) {
  return (
    <main className={className} style={k.aksen ? ({ [aksen]: k.aksen } as CSSProperties) : undefined}>
      <noscript>
        <style>{"[data-sampul]{display:none!important}"}</style>
      </noscript>
      {children}
      {k.musik !== "tanpa" && <MusicButton className={cx.musik} eqClassName={cx.eq} />}
      <Suspense fallback={null}>
        <Beacon guest={guest} inv={inv} invId={invId} />
      </Suspense>
    </main>
  );
}

/** RSVP dan daftar ucapan dengan tempat kosong selama dimuat. */
export function BukuTamu({ inv, invId, guest, cx, rupa }: Omit<TemaProps, "k"> & { cx: Cx; rupa: Rupa }) {
  return (
    <Suspense fallback={<div className={cx.skeleton} />}>
      <Ucapan inv={inv} invId={invId} guest={guest} cx={cx} lang="id" rupa={rupa} />
    </Suspense>
  );
}

/** Potongan tanggal utama untuk tata letak tipografi. iso kosong kalau klien belum mengisinya. */
export function tanggalTema(k: Konten) {
  const iso = tanggalUtama(k);
  const [tgl = "", bulan = "", tahun = ""] = iso ? formatTanggal(iso).split(" ") : [];
  const hari = iso ? namaHari(iso) : "";
  return { iso, hari, tgl, bulan, tahun, lengkap: iso ? `${hari}, ${formatTanggal(iso)}` : "" };
}

export const namaLengkap = (m: { gelar: string; nama: string }) => (m.gelar ? `${m.gelar} ${m.nama}` : m.nama);
export const satuBaris = (t: string) => t.replace(/\n/g, " ");
