import { mapLinks, type Lokasi as L } from "@/lib/konten";
import { COPY, type Lang } from "./copy";
import type { Cx } from "./types";

/** Peta lokasi (iframe Google Maps, dimuat saat digulir) dengan tombol rute dan buka peta. */
export function Lokasi({ lokasi, cx, lang }: { lokasi: L; cx: Cx; lang: Lang }) {
  const links = mapLinks(lokasi);
  if (!links) return null;
  const t = COPY[lang];
  return (
    <div className={cx.lokasi}>
      <div className={cx.mapFrame}>
        <iframe
          src={links.embed}
          title={`Peta lokasi ${lokasi.nama}`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        <span className={cx.mapPin} aria-hidden="true" />
      </div>
      {(lokasi.nama || lokasi.alamat) && (
        <div className={cx.lokasiText}>
          {lokasi.nama && <p className={cx.lokasiNama}>{lokasi.nama}</p>}
          {lokasi.alamat && <p className={cx.lokasiAlamat}>{lokasi.alamat}</p>}
        </div>
      )}
      <div className={cx.lokasiActions}>
        <a href={links.rute} className={cx.pillSolid} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 11 21 3l-8 18-2-8-8-2Z" />
          </svg>
          {t.rute}
        </a>
        <a href={links.buka} className={cx.pillGhost} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
          </svg>
          {t.peta}
        </a>
      </div>
    </div>
  );
}
