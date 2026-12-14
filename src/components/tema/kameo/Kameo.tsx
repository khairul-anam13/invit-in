import { Bodoni_Moda } from "next/font/google";
import { calendarUrl, formatTanggal, fotoUrl, hariH, pasangan, rentangJam, type Foto, type Mempelai } from "@/lib/konten";
import base from "../shared/base.module.css";
import { Countdown } from "../shared/Countdown";
import { gabung } from "../shared/cx";
import { BukuTamu, Kerangka, namaLengkap, satuBaris, tanggalTema } from "../shared/Kerangka";
import { Lokasi } from "../shared/Lokasi";
import type { TemaProps } from "../shared/types";
import { Liontin } from "./Liontin";
import { Medali } from "./Medali";
import { Karangan, Untai } from "./Relief";
import s from "./kameo.module.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-bodoni", display: "swap" });
const cx = gabung(base, s);

/** Tema Kameo: relief porselen putih di atas biru, seperti keramik jasper lama. */
export function Kameo(props: TemaProps) {
  const { k } = props;
  const [a, b] = pasangan(k);
  const t = tanggalTema(k);
  const [utama, fotoA, fotoB] = k.foto;
  return (
    <Kerangka {...props} cx={cx} className={`${s.page} ${bodoni.variable}`} aksen="--biru">
      <Liontin guest={props.guest} a={a.panggilan} b={b.panggilan} foto={utama} musik={k.musik} />

      <header className={s.hero}>
        <div className={s.bingkai}>
          <Karangan />
          <div className={s.oval}>
            {utama ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fotoUrl(utama)} alt={`${a.panggilan} dan ${b.panggilan}`} />
            ) : (
              <span className={s.monogram} aria-hidden="true">
                {a.panggilan.slice(0, 1)}
                <i>&amp;</i>
                {b.panggilan.slice(0, 1)}
              </span>
            )}
          </div>
        </div>
        <h1 className={s.nama}>
          {a.panggilan} <i>&amp;</i> {b.panggilan}
        </h1>
        <p>{t.lengkap}</p>
      </header>

      <section className={s.porselen} aria-label="Kedua mempelai">
        <div className={s.kolom}>
          {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
          <p>{k.pembuka}</p>
          <Orang m={a} foto={fotoA} />
          <p className={s.dan}>dan</p>
          <Orang m={b} foto={fotoB} />
        </div>
      </section>

      {t.iso && (
        <section className={s.lapisBiru} aria-labelledby="km-tanggal">
          <Untai />
          <div className={s.kolom}>
            <h2 id="km-tanggal" className={s.tanggal}>
              <span>{t.hari}</span> <span className={s.angka}>{t.tgl}</span>{" "}
              <span>
                {t.bulan} {t.tahun}
              </span>
            </h2>
            <Countdown iso={hariH(k)} cx={cx} lang="id" />
            <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
              Simpan di kalender
            </a>
          </div>
        </section>
      )}

      <section className={s.porselen} aria-labelledby="km-acara">
        <div className={s.kolom}>
          <h2 id="km-acara" className={s.h2}>
            Waktu dan tempat
          </h2>
          <p>{k.ajakan}</p>
          <ol className={s.acara}>
            {k.acara.map((ac, i) => (
              <li key={`${ac.nama}-${i}`}>
                <h3>{ac.nama}</h3>
                <p className={s.jam}>{rentangJam(ac, k.zona)}</p>
                {ac.tanggal && ac.tanggal !== t.iso && <p>{formatTanggal(ac.tanggal)}</p>}
                {ac.tempat && <p>{ac.tempat}</p>}
              </li>
            ))}
          </ol>
          <div className={s.rataKiri}>
            <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
          </div>
        </div>
      </section>

      <section className={s.lapisBiru} aria-labelledby="km-ucapan">
        <Untai />
        <div className={s.kolom}>
          <h2 id="km-ucapan" className={s.h2}>
            Kehadiran dan doa
          </h2>
          <p>Kabari kami apakah Anda bisa hadir, dan tuliskan doa untuk kami berdua.</p>
          <div className={`${s.rataKiri} ${s.bukuTamu}`}>
            <BukuTamu {...props} cx={cx} rupa="melati" />
          </div>
        </div>
      </section>

      <footer className={`${s.porselen} ${s.penutup}`}>
        <div className={s.kolom}>
          <p>{k.pengundang.salam}</p>
          <p className={s.pengundang}>{k.pengundang.nama}</p>
          {k.pengundang.alias && <p>{k.pengundang.alias}</p>}
          {k.salamIslami && <p className={s.salam}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        </div>
      </footer>
    </Kerangka>
  );
}

function Orang({ m, foto }: { m: Mempelai; foto?: Foto }) {
  return (
    <article className={s.orang}>
      <Medali nama={m.panggilan} foto={foto} />
      <h2 className={s.orangNama}>{namaLengkap(m)}</h2>
      {m.orangTua && <p>{m.orangTua}</p>}
      {m.alamat && <p className={s.redup}>{satuBaris(m.alamat)}</p>}
    </article>
  );
}
