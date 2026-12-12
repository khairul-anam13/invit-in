import { Suspense } from "react";
import { youngSerif } from "@/components/fonts";
import { keAksaraJawa } from "@/lib/aksara";
import {
  calendarUrl,
  dintenPasaran,
  formatJam,
  formatTanggal,
  hariH,
  pasangan,
  tanggalUtama,
  type Konten,
  type Mempelai,
} from "@/lib/konten";
import { Beacon } from "../shared/Beacon";
import { Countdown } from "../shared/Countdown";
import { Lokasi } from "../shared/Lokasi";
import { Ucapan } from "../shared/Ucapan";
import type { TemaProps } from "../shared/types";
import { AksaraFlip } from "./AksaraFlip";
import { Dock } from "./Dock";
import { Gerbang } from "./Gerbang";
import { Janur } from "./Janur";
import { Weton } from "./Weton";
import s from "./undangan.module.css";

const NOSCRIPT_CSS = "[data-gerbang]{display:none!important}[data-rise]{opacity:1!important;transform:none!important}";

function hariLengkap(iso: string) {
  const { dina, pasaran } = dintenPasaran(iso);
  return `${dina} ${pasaran}, ${formatTanggal(iso)}`.replace(/^ ,\s*/, "");
}

/** Tema Janur Lurik: regol dua daun pintu, weton berputar, gendhing. */
export function Invitation({ k, inv, invId, guest }: TemaProps) {
  const [a, b] = pasangan(k);
  const tanggal = tanggalUtama(k);
  const tanggalLengkap = tanggal ? hariLengkap(tanggal) : "";
  return (
    <main id="undangan" className={`${s.page} ${youngSerif.variable}`} data-regol="tutup" style={k.aksen ? ({ "--janur": k.aksen } as React.CSSProperties) : undefined}>
      <noscript>
        <style>{NOSCRIPT_CSS}</style>
      </noscript>
      <div className={s.thread} aria-hidden="true" />
      <Gerbang guest={guest} wanita={a.panggilan} pria={b.panggilan} tanggal={tanggalLengkap} musik={k.musik} />
      <Hero k={k} tanggal={tanggalLengkap} />
      <MempelaiSection k={k} />
      {tanggal && <Dinten k={k} tanggal={tanggal} />}
      <Rantaman k={k} />
      <section className={`${s.sheet} ${s.pangestu}`} id="pangestu" aria-labelledby="pangestu-title">
        <div className={s.inner}>
          <h2 id="pangestu-title" className={s.h2}>Atur pangestu</h2>
          <p className={s.lead}>Kabari kami apakah panjenengan bisa hadir, dan titipkan doa untuk kedua mempelai.</p>
          <Suspense fallback={<div className={s.formSkeleton} />}>
            <Ucapan inv={inv} invId={invId} guest={guest} cx={s} lang="jv" rupa="melati" />
          </Suspense>
        </div>
      </section>
      <Panutup k={k} />
      <Dock musik={k.musik !== "tanpa"} />
      <Suspense fallback={null}>
        <Beacon guest={guest} inv={inv} invId={invId} />
      </Suspense>
    </main>
  );
}

function Rise({ children, d, className }: { children: React.ReactNode; d: number; className?: string }) {
  return (
    <span className={`${s.line} ${className ?? ""}`}>
      <span data-rise="" style={{ "--d": d } as React.CSSProperties}>
        {children}
      </span>
    </span>
  );
}

const aksaraOf = (m: Mempelai) => m.aksara || keAksaraJawa(m.panggilan);

function Hero({ k, tanggal }: { k: Konten; tanggal: string }) {
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const { dina, pasaran } = iso ? dintenPasaran(iso) : { dina: "", pasaran: "" };
  const titik = iso ? iso.split("-").reverse().join(".") : "";
  const pita = `${a.panggilan} ${aksaraOf(a)} ${b.panggilan} ${aksaraOf(b)} ${dina} ${pasaran} ${titik} `;
  return (
    <section className={s.hero} aria-labelledby="judul">
      <Janur className={s.heroJanur} />
      <div className={s.heroBody}>
        <p className={s.heroKicker}>
          <Rise d={0}>Pawiwahan</Rise>
        </p>
        <h1 id="judul" className={s.heroNames}>
          <Rise d={1}>{a.nama}</Rise>
          <Rise d={2} className={s.heroAmp}>&amp;</Rise>
          <Rise d={3}>{b.nama}</Rise>
        </h1>
        <p className={s.heroDate}>
          <Rise d={4}>{tanggal}</Rise>
        </p>
      </div>
      <div className={s.pita} aria-hidden="true">
        <div className={s.pitaTrack}>
          <span>{pita.repeat(3)}</span>
          <span>{pita.repeat(3)}</span>
        </div>
      </div>
    </section>
  );
}

function MempelaiSection({ k }: { k: Konten }) {
  const [a, b] = pasangan(k);
  return (
    <section className={s.sheet} id="mempelai" aria-label="Kedua mempelai">
      <div className={s.inner}>
        {k.salamIslami && <p className={s.salam}>Assalamu&rsquo;alaikum Wr. Wb.</p>}
        <p className={s.pambuka}>{k.pembuka}</p>
        <Profil m={a} />
        <div className={s.dhaup}>
          <span className={s.dhaupLurik} aria-hidden="true" />
          <span className={s.dhaupText}>dhaup kaliyan</span>
          <span className={s.dhaupLurik} aria-hidden="true" />
        </div>
        <Profil m={b} />
        <p className={s.hint}>Ketuk aksara Jawa untuk melihat cara bacanya.</p>
      </div>
    </section>
  );
}

function Profil({ m }: { m: Mempelai }) {
  return (
    <article className={s.profil}>
      <AksaraFlip aksara={aksaraOf(m)} latin={m.panggilan} />
      <div className={s.profilText}>
        <h2 className={s.profilName}>
          {m.gelar && <span className={s.gelar}>{m.gelar}</span>} {m.nama}
        </h2>
        <p className={s.orangTua}>{m.orangTua}</p>
        <p className={s.alamat}>
          {m.alamat.split("\n").map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
    </article>
  );
}

function Dinten({ k, tanggal }: { k: Konten; tanggal: string }) {
  const { dina, pasaran } = dintenPasaran(tanggal);
  return (
    <section className={s.dinten} id="dinten" aria-labelledby="dinten-title">
      <div className={s.inner}>
        <h2 id="dinten-title" className={s.dintenKicker}>Dinten pawiwahan</h2>
        <p className={s.wetonCaption}>Pitung dina lan limang pasaran ketemu ing {dina} {pasaran}.</p>
      </div>
      <Weton dina={dina} pasaran={pasaran} />
      <div className={s.inner}>
        <p className={s.tanggal}>{formatTanggal(tanggal)}</p>
        <Countdown iso={hariH(k)} cx={s} lang="jv" />
        <a href={calendarUrl(k)} className={s.pillOutline} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 13v5M9.5 15.5h5" />
          </svg>
          Simpan di kalender
        </a>
      </div>
    </section>
  );
}

function Rantaman({ k }: { k: Konten }) {
  return (
    <section className={s.sheet} id="acara" aria-labelledby="rantaman-title">
      <div className={s.inner}>
        <h2 id="rantaman-title" className={s.h2}>Rantaman acara</h2>
        <p className={s.lead}>{k.ajakan}</p>
        <ol className={s.timeline}>
          {k.acara.map((a, i) => (
            <li key={`${a.nama}-${i}`} className={s.acara}>
              <span className={s.acaraDot} aria-hidden="true" />
              <p className={s.jam}>
                {formatJam(a.mulai)}
                <span className={s.wib}>
                  {" "}
                  {k.zona}
                  {a.selesai ? ` - ${/^\d/.test(a.selesai) ? formatJam(a.selesai) : a.selesai.toLowerCase()}` : ""}
                </span>
              </p>
              <h3 className={s.acaraName}>
                {a.nama} {a.keterangan && <span className={s.acaraKet}>{a.keterangan.toLowerCase()}</span>}
              </h3>
              <dl className={s.detail}>
                {a.tanggal && (
                  <div>
                    <dt>Dinten</dt>
                    <dd>{hariLengkap(a.tanggal)}</dd>
                  </div>
                )}
                {a.tempat && (
                  <div>
                    <dt>Wonten</dt>
                    <dd>{a.tempat}</dd>
                  </div>
                )}
              </dl>
            </li>
          ))}
        </ol>
        <Lokasi lokasi={k.lokasi} cx={s} lang="jv" />
      </div>
    </section>
  );
}

function Panutup({ k }: { k: Konten }) {
  return (
    <footer className={s.panutup}>
      <div className={s.inner}>
        <p className={s.taklim}>{k.pengundang.salam}</p>
        <p className={s.pengundang}>
          {k.pengundang.nama}
          {k.pengundang.alias && <span>{k.pengundang.alias}</span>}
        </p>
        {k.salamIslami && <p className={s.salamPanutup}>Wassalamu&rsquo;alaikum Wr. Wb.</p>}
        <p className={s.maturNuwun} lang="jv-Java">
          ꦩꦠꦸꦂꦤꦸꦮꦸꦤ꧀
        </p>
        <p className={s.maturNuwunLatin}>Matur nuwun</p>
      </div>
      <Janur className={s.janurBottom} flip />
    </footer>
  );
}
