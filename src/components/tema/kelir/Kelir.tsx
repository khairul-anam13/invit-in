import { Suspense } from "react";
import { Rozha_One } from "next/font/google";
import { keAksaraJawa } from "@/lib/aksara";
import {
  calendarUrl,
  dintenPasaran,
  formatTanggal,
  hariH,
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
import { Miring } from "../shared/Miring";
import { MusicButton } from "../shared/MusicButton";
import { Ucapan } from "../shared/Ucapan";
import type { TemaProps } from "../shared/types";
import { Blencong } from "./Blencong";
import { GununganSvg } from "./GununganSvg";
import s from "./kelir.module.css";

const rozha = Rozha_One({ weight: "400", subsets: ["latin"], variable: "--f-rozha", display: "swap" });

const cx = gabung(base, s);
const aksaraOf = (m: Mempelai) => m.aksara || keAksaraJawa(m.panggilan);

/**
 * Tema Kelir: layar wayang kulit yang diterangi blencong. Nama mempelai jatuh sebagai bayangan
 * yang bergeser mengikuti kemiringan HP, seolah lampu ikut bergerak.
 */
export function Kelir({ k, inv, invId, guest }: TemaProps) {
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const { dina, pasaran } = iso ? dintenPasaran(iso) : { dina: "", pasaran: "" };
  return (
    <Miring className={`${s.page} ${rozha.variable}`} style={k.aksen ? ({ "--abang": k.aksen } as React.CSSProperties) : undefined}>
      <noscript>
        <style>{"[data-sampul]{display:none!important}"}</style>
      </noscript>
      <Blencong guest={guest} a={a.panggilan} b={b.panggilan} musik={k.musik} />

      <header className={s.hero}>
        <div className={s.bayangKayon} aria-hidden="true">
          <GununganSvg warna={false} />
        </div>
        <p className={s.heroKecil}>Pawiwahan</p>
        <h1 className={s.heroNama}>
          <span className={s.heroBaris}>
            {a.panggilan}
            <span className={s.heroAksara} lang="jv-Java" aria-hidden="true">
              {aksaraOf(a)}
            </span>
          </span>
          <span className={s.heroLan}>lan</span>
          <span className={s.heroBaris}>
            {b.panggilan}
            <span className={s.heroAksara} lang="jv-Java" aria-hidden="true">
              {aksaraOf(b)}
            </span>
          </span>
        </h1>
        {iso && (
          <p className={s.heroTanggal}>
            {dina} {pasaran}, {formatTanggal(iso)}
          </p>
        )}
      </header>

      <section className={s.bagian} aria-labelledby="kelir-mempelai">
        <h2 id="kelir-mempelai" className={s.h2}>
          Kedua mempelai
        </h2>
        {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        <p>{k.pembuka}</p>
        <Tokoh m={a} />
        <div className={s.pemisah} aria-hidden="true">
          <GununganSvg />
        </div>
        <Tokoh m={b} />
      </section>

      {iso && (
        <section className={`${s.bagian} ${s.bagianGelap}`} aria-labelledby="kelir-dina">
          <h2 id="kelir-dina" className={s.h2}>
            Dina lan pasaran
          </h2>
          <p className={s.weton}>
            <span>{dina}</span>
            <span>{pasaran}</span>
          </p>
          <p className={s.wetonTanggal}>{formatTanggal(iso)}</p>
          <Countdown iso={hariH(k)} cx={cx} lang="id" />
          <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
            Simpan di kalender
          </a>
        </section>
      )}

      <section className={s.bagian} aria-labelledby="kelir-acara">
        <h2 id="kelir-acara" className={s.h2}>
          Urutan acara
        </h2>
        <p>{k.ajakan}</p>
        <ol className={s.jejer}>
          {k.acara.map((ac, i) => (
            <li key={`${ac.nama}-${i}`}>
              <p className={s.jejerNomor}>Jejer {i + 1}</p>
              <h3 className={s.jejerNama}>{ac.nama}</h3>
              <p className={s.jejerJam}>{rentangJam(ac, k.zona)}</p>
              {ac.tanggal && ac.tanggal !== iso && <p className={s.redup}>{formatTanggal(ac.tanggal)}</p>}
              {ac.tempat && <p className={s.redup}>{ac.tempat}</p>}
            </li>
          ))}
        </ol>
        <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
      </section>

      <section className={s.bagian} aria-labelledby="kelir-pangestu">
        <h2 id="kelir-pangestu" className={s.h2}>
          Pangestu
        </h2>
        <p>Kabari kami apakah Bapak/Ibu/Saudara/i berkenan hadir, dan titipkan doa restu untuk kedua mempelai.</p>
        <Suspense fallback={<div className={s.skeleton} />}>
          <Ucapan inv={inv} invId={invId} guest={guest} cx={cx} lang="id" rupa="melati" />
        </Suspense>
      </section>

      <footer className={s.penutup}>
        <p>{k.pengundang.salam}</p>
        <p className={s.pengundang}>{k.pengundang.nama}</p>
        {k.pengundang.alias && <p className={s.redup}>{k.pengundang.alias}</p>}
        {k.salamIslami && <p className={s.salam}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        <p className={s.maturNuwun} lang="jv-Java">
          ꦩꦠꦸꦂꦤꦸꦮꦸꦤ꧀
        </p>
      </footer>

      {k.musik !== "tanpa" && <MusicButton className={s.musik} eqClassName={s.eq} on="Gendhing" off="Bisu" />}
      <Suspense fallback={null}>
        <Beacon guest={guest} inv={inv} invId={invId} />
      </Suspense>
    </Miring>
  );
}

function Tokoh({ m }: { m: Mempelai }) {
  return (
    <article className={s.tokoh}>
      <span className={s.cap} lang="jv-Java" aria-hidden="true">
        {aksaraOf(m)}
      </span>
      <div>
        <h3 className={s.tokohNama}>
          {m.gelar && `${m.gelar} `}
          {m.nama}
        </h3>
        {m.orangTua && <p>{m.orangTua}</p>}
        {m.alamat && <p className={s.redup}>{m.alamat.replace(/\n/g, " ")}</p>}
      </div>
    </article>
  );
}
