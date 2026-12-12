import { Suspense } from "react";
import { Figtree, Gloock } from "next/font/google";
import { calendarUrl, formatTanggal, hariH, namaHari, pasangan, rentangJam, tanggalUtama, type Mempelai } from "@/lib/konten";
import base from "../shared/base.module.css";
import { Beacon } from "../shared/Beacon";
import { gabung } from "../shared/cx";
import { Lokasi } from "../shared/Lokasi";
import { MusicButton } from "../shared/MusicButton";
import { Ucapan } from "../shared/Ucapan";
import type { TemaProps } from "../shared/types";
import { Amplop } from "./Amplop";
import { FlipCount } from "./FlipCount";
import { Miring } from "../shared/Miring";
import { Panggung } from "./Panggung";
import s from "./diorama.module.css";

const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--f-gloock", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--f-figtree", display: "swap" });

const cx = gabung(base, s);

/** Tema Diorama: amplop 3D dan diorama kertas berlapis yang bergerak mengikuti kemiringan HP. */
export function Diorama({ k, inv, invId, guest }: TemaProps) {
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const dina = iso ? namaHari(iso) : "";
  const tanggal = iso ? `${dina}, ${formatTanggal(iso)}` : "";
  return (
    <Miring
      className={`${s.page} ${gloock.variable} ${figtree.variable}`}
      style={k.aksen ? ({ "--aksen": k.aksen } as React.CSSProperties) : undefined}
    >
      <noscript>
        <style>{"[data-sampul]{display:none!important}"}</style>
      </noscript>
      <Amplop guest={guest} a={a.panggilan} b={b.panggilan} musik={k.musik} />
      <Panggung a={a.panggilan} b={b.panggilan} tanggal={tanggal} />

      <div className={s.isi}>
        <Kartu label="Kedua mempelai">
          {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Wr. Wb.</p>}
          <p>{k.pembuka}</p>
          <div className={s.pasangan}>
            <Foto m={a} sisi="kiri" />
            <Foto m={b} sisi="kanan" />
          </div>
        </Kartu>

        {iso && (
          <Kartu judul="Menuju hari bahagia">
            <p className={s.tanggalBesar}>{tanggal}</p>
            <FlipCount iso={hariH(k)} />
            <a href={calendarUrl(k)} className={s.tombolGaris} target="_blank" rel="noopener noreferrer">
              Simpan di kalender
            </a>
          </Kartu>
        )}

        <Kartu judul="Rangkaian acara">
          <p>{k.ajakan}</p>
          <ol className={s.acara}>
            {k.acara.map((ac, i) => (
              <li key={`${ac.nama}-${i}`} className={s.acaraItem}>
                <p className={s.acaraJam}>{rentangJam(ac, k.zona)}</p>
                <h3 className={s.acaraNama}>{ac.nama}</h3>
                {ac.tanggal && ac.tanggal !== iso && <p className={s.redup}>{formatTanggal(ac.tanggal)}</p>}
                {ac.tempat && <p className={s.redup}>{ac.tempat}</p>}
              </li>
            ))}
          </ol>
          <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
        </Kartu>

        <Kartu judul="Kabar dan doa">
          <p>Konfirmasi kehadiran Anda dan titipkan doa untuk kami.</p>
          <Suspense fallback={<div className={s.skeleton} />}>
            <Ucapan inv={inv} invId={invId} guest={guest} cx={cx} lang="id" rupa="kelopak" />
          </Suspense>
        </Kartu>
      </div>

      <footer className={s.penutup}>
        <p>{k.pengundang.salam}</p>
        <p className={s.pengundang}>{k.pengundang.nama}</p>
        {k.pengundang.alias && <p className={s.redup}>{k.pengundang.alias}</p>}
        {k.salamIslami && <p className={s.salam}>Wassalamu&rsquo;alaikum Wr. Wb.</p>}
      </footer>

      {k.musik !== "tanpa" && <MusicButton className={s.musik} eqClassName={s.eq} />}
      <Suspense fallback={null}>
        <Beacon guest={guest} inv={inv} invId={invId} />
      </Suspense>
    </Miring>
  );
}

/** Kartu kertas yang berdiri dari bawah saat digulir, lalu ikut miring bersama HP. */
function Kartu({ judul, label, children }: { judul?: string; label?: string; children: React.ReactNode }) {
  return (
    <section className={s.kartu} aria-label={label ?? judul}>
      <div className={s.kartuIsi}>
        {judul && <h2 className={s.h2}>{judul}</h2>}
        {children}
      </div>
    </section>
  );
}

function Foto({ m, sisi }: { m: Mempelai; sisi: "kiri" | "kanan" }) {
  return (
    <article className={s.foto} data-sisi={sisi}>
      <span className={s.fotoInisial} aria-hidden="true">
        {m.panggilan.slice(0, 1)}
      </span>
      <h3 className={s.fotoNama}>
        {m.gelar && `${m.gelar} `}
        {m.nama}
      </h3>
      {m.orangTua && <p className={s.kecil}>{m.orangTua}</p>}
      {m.alamat && <p className={`${s.kecil} ${s.redup}`}>{m.alamat.replace(/\n/g, " ")}</p>}
    </article>
  );
}
