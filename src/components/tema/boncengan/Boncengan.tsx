import { Bricolage_Grotesque } from "next/font/google";
import { calendarUrl, formatTanggal, hariH, pasangan, rentangJam, type Mempelai } from "@/lib/konten";
import base from "../shared/base.module.css";
import { Countdown } from "../shared/Countdown";
import { gabung } from "../shared/cx";
import { BukuTamu, Kerangka, namaLengkap, satuBaris, tanggalTema } from "../shared/Kerangka";
import { Lokasi } from "../shared/Lokasi";
import type { TemaProps } from "../shared/types";
import { Garasi } from "./Garasi";
import { Panggung } from "./Panggung";
import s from "./boncengan.module.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-brico", display: "swap" });
const cx = gabung(base, s);

/** Tema Boncengan: mempelai naik skuter dari pagi sampai malam, bagian undangan jadi rambu di tepi jalan. */
export function Boncengan(props: TemaProps) {
  const { k } = props;
  const [a, b] = pasangan(k);
  const t = tanggalTema(k);
  const [th = "", bl = "", tg = ""] = t.iso ? t.iso.split("-") : [];
  return (
    <Kerangka {...props} cx={cx} className={`${s.page} ${bricolage.variable}`} aksen="--cat">
      <Garasi guest={props.guest} a={a.panggilan} b={b.panggilan} musik={k.musik} />
      <Panggung />

      <div className={s.isi}>
        <header className={s.hero}>
          <h1 className={s.nama}>
            {a.panggilan} <span>&amp; {b.panggilan}</span>
          </h1>
          <p className={s.heroTeks}>
            {t.iso ? `Berangkat ke pelaminan ${t.lengkap}.` : "Berangkat ke pelaminan."} Gulir untuk ikut jalan.
          </p>
        </header>

        <section className={s.papan} aria-label="Kedua mempelai">
          {k.salamIslami && <p className={s.tebal}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
          <p>{k.pembuka}</p>
          <Orang m={a} />
          <Orang m={b} kedua />
        </section>

        {t.iso && (
          <section className={s.platBagian} aria-labelledby="bc-tanggal">
            <h2 id="bc-tanggal" className="visually-hidden">
              {t.lengkap}
            </h2>
            <div className={s.plat} aria-hidden="true">
              <span className={s.platBesar}>
                {a.panggilan.slice(0, 1)} {tg}
                {bl} {b.panggilan.slice(0, 1)}
              </span>
              <span className={s.platKecil}>
                {bl}.{th.slice(2)}
              </span>
            </div>
            <div className={s.platInfo}>
              <p className={s.h2}>{t.lengkap}</p>
              <Countdown iso={hariH(k)} cx={cx} lang="id" />
              <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
                Simpan di kalender
              </a>
            </div>
          </section>
        )}

        <section className={`${s.papan} ${s.rambu}`} aria-labelledby="bc-acara">
          <h2 id="bc-acara" className={s.h2}>
            Lurus terus ke sini
          </h2>
          <p>{k.ajakan}</p>
          <ol className={s.acara}>
            {k.acara.map((ac, i) => (
              <li key={`${ac.nama}-${i}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 22V5M5 11.5 12 4.5l7 7" />
                </svg>
                <div>
                  <h3>{ac.nama}</h3>
                  <p className={s.tebal}>{rentangJam(ac, k.zona)}</p>
                  {ac.tanggal && ac.tanggal !== t.iso && <p>{formatTanggal(ac.tanggal)}</p>}
                  {ac.tempat && <p>{ac.tempat}</p>}
                </div>
              </li>
            ))}
          </ol>
          <div className={s.peta}>
            <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
          </div>
        </section>

        <section className={s.papan} aria-labelledby="bc-ucapan">
          <h2 id="bc-ucapan" className={s.h2}>
            Anda ikut?
          </h2>
          <p>Kabari kami supaya kursinya kami siapkan. Doa Anda kami bawa di bagasi.</p>
          <BukuTamu {...props} cx={cx} rupa="konfeti" />
        </section>

        <footer className={`${s.papan} ${s.penutup}`}>
          <p>{k.pengundang.salam}</p>
          <p className={s.h2}>{k.pengundang.nama}</p>
          {k.pengundang.alias && <p>{k.pengundang.alias}</p>}
          {k.salamIslami && <p className={s.tebal}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        </footer>
      </div>
    </Kerangka>
  );
}

function Orang({ m, kedua }: { m: Mempelai; kedua?: boolean }) {
  return (
    <article className={s.orang}>
      <svg viewBox="0 0 64 50" aria-hidden="true" data-kedua={kedua || undefined}>
        <path d="M4 34C4 14 16 4 32 4s27 11 28 26l2 6H34L14 46C8 46 4 42 4 34Z" />
        <path d="M17 18c4-5 9-7 15-7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div>
        <h2 className={s.orangNama}>{namaLengkap(m)}</h2>
        {m.orangTua && <p>{m.orangTua}</p>}
        {m.alamat && <p className={s.redup}>{satuBaris(m.alamat)}</p>}
      </div>
    </article>
  );
}
