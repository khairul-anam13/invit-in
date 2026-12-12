import { Suspense } from "react";
import { Unbounded } from "next/font/google";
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
import { Countdown } from "../shared/Countdown";
import { gabung } from "../shared/cx";
import { Lokasi } from "../shared/Lokasi";
import { MusicButton } from "../shared/MusicButton";
import { Ucapan } from "../shared/Ucapan";
import type { TemaProps } from "../shared/types";
import { Gosok } from "./Gosok";
import { Sobek } from "./Sobek";
import s from "./karcis.module.css";

const unbounded = Unbounded({ subsets: ["latin"], variable: "--f-karcis", display: "swap" });

const cx = gabung(base, s);

/** Tema Karcis: undangan sebagai tiket acara. Warna berani, tipografi lebar, interaksi sobek dan gosok. */
export function Karcis({ k, inv, invId, guest }: TemaProps) {
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const dina = iso ? namaHari(iso) : "";
  const titik = iso ? iso.split("-").reverse().join(".") : "";
  const pita = `${a.panggilan} + ${b.panggilan} • ${titik} • `;
  return (
    <main className={`${s.page} ${unbounded.variable}`} style={k.aksen ? ({ "--lemon": k.aksen } as React.CSSProperties) : undefined}>
      <noscript>
        <style>{"[data-sampul]{display:none!important}"}</style>
      </noscript>
      <Sobek guest={guest} a={a.panggilan} b={b.panggilan} tanggal={iso ? `${dina}, ${formatTanggal(iso)}` : ""} musik={k.musik} />

      <header className={s.hero}>
        <p className={s.heroKecil}>Kami menikah</p>
        <h1
          className={s.heroNama}
          style={{ "--panjang": Math.max(a.panggilan.length, b.panggilan.length, 3) } as React.CSSProperties}
        >
          <span>{a.panggilan}</span>
          <span className={s.plus} aria-label="dan">
            +
          </span>
          <span>{b.panggilan}</span>
        </h1>
        {titik && (
          <p className={s.stiker} aria-hidden="true">
            {titik}
          </p>
        )}
      </header>

      <div className={s.pita} aria-hidden="true">
        <div className={s.pitaJalan}>
          <span>{pita.repeat(4)}</span>
          <span>{pita.repeat(4)}</span>
        </div>
      </div>

      {iso && (
        <section className={`${s.blok} ${s.putih}`} aria-labelledby="karcis-tanggal">
          <div className={s.kolom}>
            <h2 id="karcis-tanggal" className={s.h2}>
              Catat tanggalnya
            </h2>
            <Gosok>
              <p className={s.gosokHari}>{dina}</p>
              <p className={s.gosokTanggal}>{formatTanggal(iso)}</p>
            </Gosok>
            <Countdown iso={hariH(k)} cx={cx} lang="id" />
            <a href={calendarUrl(k)} className={s.tombolKecil} target="_blank" rel="noopener noreferrer">
              Simpan di kalender
            </a>
          </div>
        </section>
      )}

      <section className={`${s.blok} ${s.merahMuda}`} aria-labelledby="karcis-mempelai">
        <div className={s.kolom}>
          <h2 id="karcis-mempelai" className={s.h2}>
            Pasangan hari ini
          </h2>
          {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Wr. Wb.</p>}
          <p>{k.pembuka}</p>
          <div className={s.duaKartu}>
            <Kartu m={a} miring={-2} />
            <Kartu m={b} miring={2} />
          </div>
        </div>
      </section>

      <section className={`${s.blok} ${s.biru}`} aria-labelledby="karcis-acara">
        <div className={s.kolom}>
          <h2 id="karcis-acara" className={s.h2}>
            Jadwal acara
          </h2>
          <p>{k.ajakan}</p>
          <ol className={s.acara}>
            {k.acara.map((ac, i) => (
              <li key={`${ac.nama}-${i}`} className={s.tiket}>
                <div className={s.tiketJam}>{rentangJam(ac, k.zona)}</div>
                <div className={s.tiketIsi}>
                  <h3 className={s.tiketNama}>{ac.nama}</h3>
                  {ac.tanggal && <p>{formatTanggal(ac.tanggal)}</p>}
                  {ac.tempat && <p className={s.redup}>{ac.tempat}</p>}
                </div>
              </li>
            ))}
          </ol>
          <div className={s.petaKartu}>
            <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
          </div>
        </div>
      </section>

      <section className={`${s.blok} ${s.putih}`} aria-labelledby="karcis-ucapan">
        <div className={s.kolom}>
          <h2 id="karcis-ucapan" className={s.h2}>
            Kamu datang?
          </h2>
          <p>Konfirmasi kehadiran dan tulis ucapan untuk kami.</p>
          <Suspense fallback={<div className={s.skeleton} />}>
            <Ucapan inv={inv} invId={invId} guest={guest} cx={cx} lang="id" rupa="konfeti" />
          </Suspense>
        </div>
      </section>

      <footer className={s.penutup}>
        <div className={s.kolom}>
          <p className={s.sampaiJumpa}>Sampai ketemu!</p>
          <p>{k.pengundang.salam}</p>
          <p className={s.pengundang}>{k.pengundang.nama}</p>
          {k.pengundang.alias && <p>{k.pengundang.alias}</p>}
          {k.salamIslami && <p className={s.salam}>Wassalamu&rsquo;alaikum Wr. Wb.</p>}
        </div>
      </footer>

      {k.musik !== "tanpa" && <MusicButton className={s.musik} eqClassName={s.eq} on="Musik" off="Bisu" />}
      <Suspense fallback={null}>
        <Beacon guest={guest} inv={inv} invId={invId} />
      </Suspense>
    </main>
  );
}

function Kartu({ m, miring }: { m: Mempelai; miring: number }) {
  return (
    <article className={s.kartu} style={{ "--miring": `${miring}deg` } as React.CSSProperties}>
      <span className={s.inisial} aria-hidden="true">
        {m.panggilan.slice(0, 1)}
      </span>
      <h3 className={s.kartuNama}>
        {m.gelar && `${m.gelar} `}
        {m.nama}
      </h3>
      {m.orangTua && <p>{m.orangTua}</p>}
      {m.alamat && <p className={s.redup}>{m.alamat.replace(/\n/g, " ")}</p>}
    </article>
  );
}
