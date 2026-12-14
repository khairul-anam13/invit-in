import { Shippori_Mincho } from "next/font/google";
import { calendarUrl, formatTanggal, hariH, pasangan, rentangJam, type Mempelai } from "@/lib/konten";
import base from "../shared/base.module.css";
import { Countdown } from "../shared/Countdown";
import { gabung } from "../shared/cx";
import { BukuTamu, Kerangka, namaLengkap, satuBaris, tanggalTema } from "../shared/Kerangka";
import { Lokasi } from "../shared/Lokasi";
import type { TemaProps } from "../shared/types";
import { Amplop } from "./Amplop";
import { Omikuji } from "./Omikuji";
import { Simpul } from "./Simpul";
import s from "./mizuhiki.module.css";

const mincho = Shippori_Mincho({ subsets: ["latin"], weight: ["700"], variable: "--f-mincho", display: "swap" });
const cx = gabung(base, s);

/** Tema Mizuhiki: Jepang modern. Nama tegak, satu lingkaran merah, dan banyak ruang kosong. */
export function Mizuhiki(props: TemaProps) {
  const { k } = props;
  const [a, b] = pasangan(k);
  const t = tanggalTema(k);
  return (
    <Kerangka {...props} cx={cx} className={`${s.page} ${mincho.variable}`} aksen="--shu">
      <Amplop guest={props.guest} a={a.panggilan} b={b.panggilan} musik={k.musik} />

      <header className={s.hero}>
        <span className={s.matahari} aria-hidden="true" />
        <h1
          className={s.tegak}
          style={{ "--panjang": Math.max(a.panggilan.length, b.panggilan.length, 4) } as React.CSSProperties}
          aria-label={`${a.panggilan} dan ${b.panggilan}`}
        >
          <span>{a.panggilan}</span>
          <span>{b.panggilan}</span>
        </h1>
        <div className={s.heroTeks}>
          <p>Undangan pernikahan</p>
          <p className={s.heroTanggal}>{t.lengkap}</p>
        </div>
      </header>

      <section className={s.kolom} aria-label="Kedua mempelai">
        {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
        <p>{k.pembuka}</p>
        <div className={s.keluarga}>
          <Orang m={a} />
          <Orang m={b} />
        </div>
      </section>

      {t.iso && (
        <section className={s.kolom} aria-labelledby="mz-tanggal">
          <h2 id="mz-tanggal" className={s.h2}>
            {t.bulan} {t.tahun}
          </h2>
          <Kalender iso={t.iso} />
          <Countdown iso={hariH(k)} cx={cx} lang="id" />
          <a href={calendarUrl(k)} className={s.tautan} target="_blank" rel="noopener noreferrer">
            Simpan di kalender
          </a>
        </section>
      )}

      <section className={s.ombak} aria-labelledby="mz-acara">
        <div className={s.kolom}>
          <h2 id="mz-acara" className={s.h2}>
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
          <div className={s.peta}>
            <Lokasi lokasi={k.lokasi} cx={cx} lang="id" />
          </div>
        </div>
      </section>

      <section className={s.kolom} aria-labelledby="mz-omikuji">
        <h2 id="mz-omikuji" className={s.h2}>
          Ambil omikuji Anda
        </h2>
        <p>Di Jepang, orang mengocok kotak lalu menarik satu ramalan. Yang di sini semuanya baik.</p>
        <Omikuji />
      </section>

      <section className={s.kolom} aria-labelledby="mz-ucapan">
        <h2 id="mz-ucapan" className={s.h2}>
          Kehadiran dan doa
        </h2>
        <p>Kabari kami apakah Anda bisa datang, lalu tuliskan doa untuk digantung di sini.</p>
        <BukuTamu {...props} cx={cx} rupa="kelopak" />
      </section>

      <footer className={s.penutup}>
        <Simpul className={s.penutupSimpul} />
        <p>{k.pengundang.salam}</p>
        <p className={s.pengundang}>{k.pengundang.nama}</p>
        {k.pengundang.alias && <p>{k.pengundang.alias}</p>}
        {k.salamIslami && <p className={s.salam}>Wassalamu&rsquo;alaikum Warahmatullahi Wabarakatuh</p>}
      </footer>
    </Kerangka>
  );
}

function Orang({ m }: { m: Mempelai }) {
  return (
    <article className={s.orang}>
      <span className={s.kamon} aria-hidden="true">
        <svg viewBox="-50 -50 100 100">
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M0-20C14-28 14-40 0-46C-14-40-14-28 0-20Z" transform={`rotate(${i * 45})`} />
          ))}
        </svg>
        <span>{m.panggilan.slice(0, 1)}</span>
      </span>
      <h2 className={s.orangNama}>{namaLengkap(m)}</h2>
      {m.orangTua && <p>{m.orangTua}</p>}
      {m.alamat && <p className={s.redup}>{satuBaris(m.alamat)}</p>}
    </article>
  );
}

/** Kalender sebulan dengan hari-H dilingkari kuas. */
function Kalender({ iso }: { iso: string }) {
  const [th, bl, tg] = iso.split("-").map(Number);
  const geser = (new Date(Date.UTC(th, bl - 1, 1)).getUTCDay() + 6) % 7;
  const jumlah = new Date(Date.UTC(th, bl, 0)).getUTCDate();
  return (
    <div className={s.kalender} role="img" aria-label={`Kalender, ${formatTanggal(iso)} dilingkari`}>
      {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((h) => (
        <span key={h} className={s.kalHari}>
          {h}
        </span>
      ))}
      {Array.from({ length: geser }, (_, i) => (
        <span key={`k${i}`} />
      ))}
      {Array.from({ length: jumlah }, (_, i) => (
        <span key={i} className={i + 1 === tg ? s.hariH : undefined}>
          {i + 1}
          {i + 1 === tg && (
            <svg viewBox="0 0 60 60">
              <path d="M44 10C28 0 6 12 6 32s20 26 36 18S58 18 38 8" pathLength={1} />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
