import { Archivo } from "next/font/google";
import { calendarUrl, formatTanggal, fotoUrl, hariH, pasangan, rentangJam, type Foto, type Mempelai } from "@/lib/konten";
import base from "../shared/base.module.css";
import { Countdown } from "../shared/Countdown";
import { gabung } from "../shared/cx";
import { BukuTamu, Kerangka, namaLengkap, satuBaris, tanggalTema } from "../shared/Kerangka";
import { Lokasi } from "../shared/Lokasi";
import type { TemaProps } from "../shared/types";
import { LembarKontak } from "./LembarKontak";
import { Rana } from "./Rana";
import s from "./klise.module.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo", display: "swap" });
const cx = gabung(base, s);

/** Tema Klise: foto klien jadi isi utama. Tanpa foto pun undangan tetap utuh, dengan pembuka tipografi. */
export function Klise(props: TemaProps) {
  const { k } = props;
  const [a, b] = pasangan(k);
  const t = tanggalTema(k);
  const [utama, kedua, ketiga] = k.foto;
  const nama = `${a.panggilan} dan ${b.panggilan}`;
  const panjang = Math.max(a.panggilan.length, b.panggilan.length + 1, 4);
  return (
    <Kerangka {...props} cx={cx} className={`${s.page} ${archivo.variable}`} aksen="--lilin">
      <Rana guest={props.guest} foto={utama} a={a.panggilan} b={b.panggilan} musik={k.musik} />

      <header className={s.hero} data-foto={utama ? "" : undefined}>
        {utama && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fotoUrl(utama)} alt={nama} className={s.heroFoto} fetchPriority="high" />
        )}
        {t.iso && <Cap iso={t.iso} />}
        <div className={s.heroTeks}>
          <h1 className={s.nama} style={{ "--panjang": panjang } as React.CSSProperties} aria-label={nama}>
            <span>{a.panggilan}</span>
            <span>&amp;{b.panggilan}</span>
          </h1>
          <p>{t.iso ? `Menikah ${t.lengkap}` : "Akan menikah"}</p>
        </div>
      </header>

      <section className={s.kolom} aria-label="Kedua mempelai">
        {k.salamIslami && <p className={s.tebal}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        <p className={s.pembuka}>{k.pembuka}</p>
        <Orang m={a} />
        <Orang m={b} />
      </section>

      {kedua && <Cetakan foto={kedua} alt={nama} />}

      {t.iso && (
        <section className={s.kolom} aria-labelledby="kl-tanggal">
          <h2 id="kl-tanggal" className={s.tanggal}>
            <span>{t.hari}</span>
            <span>
              {t.tgl} {t.bulan}
            </span>
            <span>{t.tahun}</span>
          </h2>
          <Countdown iso={hariH(k)} cx={cx} lang="id" />
          <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
            Simpan di kalender
          </a>
        </section>
      )}

      {k.foto.length > 1 && (
        <section className={s.galeri} aria-labelledby="kl-galeri">
          <div className={s.kolom}>
            <h2 id="kl-galeri" className={s.h2}>
              Lembar kontak
            </h2>
            <p>Ketuk bingkai mana saja untuk melihatnya lebih besar. Yang dilingkari pilihan kami.</p>
          </div>
          <LembarKontak foto={k.foto} nama={nama} />
        </section>
      )}

      <section className={s.kolom} aria-labelledby="kl-acara">
        <h2 id="kl-acara" className={s.h2}>
          Waktu dan tempat
        </h2>
        <p>{k.ajakan}</p>
        <ol className={s.acara}>
          {k.acara.map((ac, i) => (
            <li key={`${ac.nama}-${i}`}>
              <h3>{ac.nama}</h3>
              <p className={s.tebal}>{rentangJam(ac, k.zona)}</p>
              {ac.tanggal && ac.tanggal !== t.iso && <p>{formatTanggal(ac.tanggal)}</p>}
              {ac.tempat && <p>{ac.tempat}</p>}
            </li>
          ))}
        </ol>
        <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
      </section>

      {ketiga && <Cetakan foto={ketiga} alt={nama} />}

      <section className={s.kolom} aria-labelledby="kl-ucapan">
        <h2 id="kl-ucapan" className={s.h2}>
          Ikut foto bersama?
        </h2>
        <p>Kabari kami apakah Anda bisa datang, lalu tulis doa atau pesan untuk kami.</p>
        <BukuTamu {...props} cx={cx} rupa="konfeti" />
      </section>

      <footer className={s.penutup}>
        <p>{k.pengundang.salam}</p>
        <p className={s.h2}>{k.pengundang.nama}</p>
        {k.pengundang.alias && <p>{k.pengundang.alias}</p>}
        {k.salamIslami && <p className={s.tebal}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
      </footer>
    </Kerangka>
  );
}

function Orang({ m }: { m: Mempelai }) {
  return (
    <article>
      <h2 className={s.h2}>{namaLengkap(m)}</h2>
      {m.orangTua && <p>{m.orangTua}</p>}
      {m.alamat && <p className={s.redup}>{satuBaris(m.alamat)}</p>}
    </article>
  );
}

/** Cetakan kertas foto yang gambarnya muncul pelan saat digulir, seperti di baki kamar gelap. */
function Cetakan({ foto, alt }: { foto: Foto; alt: string }) {
  return (
    <figure className={s.cetakan} data-tegak={foto.h > foto.w || undefined}>
      <div style={{ aspectRatio: `${foto.w} / ${foto.h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={fotoUrl(foto)} width={foto.w} height={foto.h} alt={alt} loading="lazy" />
      </div>
    </figure>
  );
}

const RUAS: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
};
const GARIS: Record<string, string> = {
  a: "M2.5 1H8.5",
  b: "M10 2.5V8.5",
  c: "M10 11.5V17.5",
  d: "M2.5 19H8.5",
  e: "M1 11.5V17.5",
  f: "M1 2.5V8.5",
  g: "M2.5 10H8.5",
};

/** Cap tanggal oranye di sudut foto, seperti hasil kamera saku lama. */
function Cap({ iso }: { iso: string }) {
  const [th, bl, tg] = iso.split("-");
  const teks = [th.slice(2), String(Number(bl)), String(Number(tg))];
  return (
    <span className={s.cap} role="img" aria-label={formatTanggal(iso)}>
      {teks.map((bagian, i) => (
        <span key={i}>
          {i === 0 && <i>&rsquo;</i>}
          {[...bagian].map((d, j) => (
            <svg key={j} viewBox="-1 -1 13 22">
              {[...(RUAS[d] ?? "")].map((r) => (
                <path key={r} d={GARIS[r]} />
              ))}
            </svg>
          ))}
        </span>
      ))}
    </span>
  );
}
