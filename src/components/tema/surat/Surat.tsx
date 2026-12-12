import { Suspense } from "react";
import { Literata } from "next/font/google";
import {
  calendarUrl,
  formatTanggal,
  hariH,
  namaHari,
  pasangan,
  rentangJam,
  tanggalUtama,
  type Mempelai,
} from "@/lib/konten";
import base from "../shared/base.module.css";
import { Beacon } from "../shared/Beacon";
import { gabung } from "../shared/cx";
import { Lokasi } from "../shared/Lokasi";
import { MusicButton } from "../shared/MusicButton";
import { Ucapan } from "../shared/Ucapan";
import type { TemaProps } from "../shared/types";
import { Sampul } from "./Sampul";
import { SisaHari } from "./SisaHari";
import s from "./surat.module.css";

const literata = Literata({ subsets: ["latin"], variable: "--f-surat", display: "swap", axes: ["opsz"] });

const cx = gabung(base, s);

/** Tema Surat: satu halaman surat yang tenang. Tipografi yang bekerja, tanpa ornamen. */
export function Surat({ k, inv, invId, guest }: TemaProps) {
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const dina = iso ? namaHari(iso) : "";
  const [tgl, bulan, tahun] = iso ? formatTanggal(iso).split(" ") : [];
  return (
    <main className={`${s.page} ${literata.variable}`} style={k.aksen ? ({ "--aksen": k.aksen } as React.CSSProperties) : undefined}>
      <noscript>
        <style>{"[data-sampul]{display:none!important}"}</style>
      </noscript>
      <Sampul guest={guest} a={a.panggilan} b={b.panggilan} musik={k.musik} />

      <header className={`${s.kolom} ${s.hero}`}>
        <p className={s.kecil}>Undangan pernikahan</p>
        <h1 className={s.nama}>
          <span>{a.nama}</span>
          <span className={s.dan}>dan</span>
          <span>{b.nama}</span>
        </h1>
        {iso && (
          <p className={s.heroTanggal}>
            {dina}, {formatTanggal(iso)}
          </p>
        )}
      </header>

      <section className={`${s.kolom} ${s.bagian}`} aria-label="Kedua mempelai">
        {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        <p className={s.teks}>{k.pembuka}</p>
        <Orang m={a} />
        <Orang m={b} />
      </section>

      {iso && (
        <section className={`${s.kolom} ${s.bagian}`} aria-labelledby="surat-tanggal">
          <h2 id="surat-tanggal" className={s.h2}>
            Tanggalnya
          </h2>
          <p className={s.tanggalBesar}>
            <span className={s.angka}>{tgl}</span>
            <span className={s.bulan}>
              <span>{bulan}</span>
              <span>{tahun}</span>
              <span className={s.redup}>{dina}</span>
            </span>
          </p>
          <SisaHari iso={hariH(k)} className={s.sisa} />
          <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
            Simpan di kalender
          </a>
        </section>
      )}

      <section className={`${s.kolom} ${s.bagian}`} aria-labelledby="surat-acara">
        <h2 id="surat-acara" className={s.h2}>
          Waktu dan tempat
        </h2>
        <p className={s.teks}>{k.ajakan}</p>
        <ol className={s.acara}>
          {k.acara.map((ac, i) => (
            <li key={`${ac.nama}-${i}`}>
              <p className={s.jam}>{rentangJam(ac, k.zona)}</p>
              <div>
                <h3 className={s.acaraNama}>{ac.nama}</h3>
                {ac.tanggal && ac.tanggal !== iso && <p className={s.redup}>{formatTanggal(ac.tanggal)}</p>}
                {ac.tempat && <p className={s.redup}>{ac.tempat}</p>}
              </div>
            </li>
          ))}
        </ol>
        <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
      </section>

      <section className={`${s.kolom} ${s.bagian}`} aria-labelledby="surat-ucapan">
        <h2 id="surat-ucapan" className={s.h2}>
          Kabar dan doa
        </h2>
        <p className={s.teks}>Kabari kami apakah Anda bisa hadir, dan tinggalkan doa untuk kami berdua.</p>
        <Suspense fallback={<div className={s.skeleton} />}>
          <Ucapan inv={inv} invId={invId} guest={guest} cx={cx} lang="id" rupa="kelopak" />
        </Suspense>
      </section>

      <footer className={`${s.kolom} ${s.bagian} ${s.penutup}`}>
        <p className={s.teks}>{k.pengundang.salam}</p>
        <p className={s.pengundang}>{k.pengundang.nama}</p>
        {k.pengundang.alias && <p className={s.redup}>{k.pengundang.alias}</p>}
        {k.salamIslami && <p className={s.salam}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
      </footer>

      {k.musik !== "tanpa" && <MusicButton className={s.musik} eqClassName={s.eq} />}
      <Suspense fallback={null}>
        <Beacon guest={guest} inv={inv} invId={invId} />
      </Suspense>
    </main>
  );
}

function Orang({ m }: { m: Mempelai }) {
  return (
    <div className={s.orang}>
      <h2 className={s.orangNama}>
        {m.gelar && `${m.gelar} `}
        {m.nama}
      </h2>
      {m.orangTua && <p>{m.orangTua}</p>}
      {m.alamat && <p className={s.redup}>{m.alamat.replace(/\n/g, " ")}</p>}
    </div>
  );
}
