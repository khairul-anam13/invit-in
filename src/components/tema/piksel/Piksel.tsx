import { Jersey_10 } from "next/font/google";
import { calendarUrl, formatTanggal, hariH, pasangan, rentangJam, type Mempelai } from "@/lib/konten";
import base from "../shared/base.module.css";
import { Countdown } from "../shared/Countdown";
import { gabung } from "../shared/cx";
import { BukuTamu, Kerangka, namaLengkap, satuBaris, tanggalTema } from "../shared/Kerangka";
import { Lokasi } from "../shared/Lokasi";
import type { TemaProps } from "../shared/types";
import { LayarJudul } from "./LayarJudul";
import { Lompat } from "./Lompat";
import { Permainan } from "./Permainan";
import { Sprite } from "./Sprite";
import { HATI, PRIA, WANITA } from "./peta";
import s from "./piksel.module.css";

const jersey = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--f-piksel", display: "swap" });
const cx = gabung(base, s);

/** Tema Piksel: undangan sebagai gim 8-bit, lengkap dengan permainan lompat yang bisa dimainkan. */
export function Piksel(props: TemaProps) {
  const { k } = props;
  const [a, b] = pasangan(k);
  const t = tanggalTema(k);
  // Urutan mempelai bisa dibalik klien, jadi gambar mengikuti data aslinya.
  const gambar = (m: Mempelai) => (m === k.pria ? PRIA : WANITA);
  return (
    <Kerangka {...props} cx={cx} className={`${s.page} ${jersey.variable}`} aksen="--merah">
      <LayarJudul guest={props.guest} a={a.panggilan} b={b.panggilan} musik={k.musik} />

      <header className={s.hero}>
        <h1 className={s.nama}>
          {a.panggilan} <span>&amp;</span> {b.panggilan}
        </h1>
        <p className={s.heroTanggal}>{t.lengkap}</p>
        <div className={s.tanah}>
          {[a, b].map((m, i) => (
            <Lompat key={i} nama={m.panggilan} hati={<Sprite peta={HATI} />}>
              <Sprite peta={gambar(m)} />
            </Lompat>
          ))}
        </div>
      </header>

      <section className={s.kolom} aria-label="Kedua mempelai">
        {k.salamIslami && <p className={s.tebal}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        <p>{k.pembuka}</p>
        {[a, b].map((m, i) => (
          <article key={i} className={s.kartu}>
            <div className={s.potret}>
              <Sprite peta={gambar(m)} />
            </div>
            <h2 className={s.kartuNama}>{namaLengkap(m)}</h2>
            <div className={s.kartuTeks}>
              {m.orangTua && <p>{m.orangTua}</p>}
              {m.alamat && <p className={s.redup}>{satuBaris(m.alamat)}</p>}
            </div>
          </article>
        ))}
      </section>

      {t.iso && (
        <section className={s.kolom} aria-labelledby="px-tanggal">
          <h2 id="px-tanggal" className={s.h2}>
            {t.lengkap}
          </h2>
          <Countdown iso={hariH(k)} cx={cx} lang="id" />
          <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
            Simpan di kalender
          </a>
        </section>
      )}

      <section className={s.kolom} aria-labelledby="px-gim">
        <h2 id="px-gim" className={s.h2}>
          Bantu mereka bertemu
        </h2>
        <Permainan a={k.pria.panggilan} b={k.wanita.panggilan} />
      </section>

      <section className={s.kolom} aria-labelledby="px-acara">
        <h2 id="px-acara" className={s.h2}>
          Misi Anda hari itu
        </h2>
        <p>{k.ajakan}</p>
        <ul className={s.acara}>
          {k.acara.map((ac, i) => (
            <li key={`${ac.nama}-${i}`}>
              <Sprite peta={HATI} />
              <div>
                <h3>{ac.nama}</h3>
                <p className={s.tebal}>{rentangJam(ac, k.zona)}</p>
                {ac.tanggal && ac.tanggal !== t.iso && <p>{formatTanggal(ac.tanggal)}</p>}
                {ac.tempat && <p>{ac.tempat}</p>}
              </div>
            </li>
          ))}
        </ul>
        <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
      </section>

      <section className={s.kolom} aria-labelledby="px-ucapan">
        <h2 id="px-ucapan" className={s.h2}>
          Gabung ke acara
        </h2>
        <p>Kabari kami apakah Anda bisa datang, lalu tinggalkan pesan untuk kami.</p>
        <BukuTamu {...props} cx={cx} rupa="piksel" />
      </section>

      <footer className={s.penutup}>
        <p>{k.pengundang.salam}</p>
        <p className={s.pengundang}>{k.pengundang.nama}</p>
        {k.pengundang.alias && <p>{k.pengundang.alias}</p>}
        {k.salamIslami && <p className={s.tebal}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
      </footer>
    </Kerangka>
  );
}
