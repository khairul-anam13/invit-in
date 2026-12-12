import { listWishes, type Wish } from "@/lib/wishes";
import { COPY, type Lang } from "./copy";
import type { Rupa } from "./melati";
import { RsvpForm } from "./RsvpForm";
import type { Cx, TamuInfo } from "./types";

const fmtWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function initials(name: string) {
  const words = name.replace(/^(bp|bpk|ibu|mas|mbak|kel|sdr|dr)\.?\s+/i, "").split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase() || "?";
}

function tone(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 4;
}

const CONTOH: Wish[] = [
  { id: -1, guestId: null, name: "Dimas Prasetyo", attendance: "hadir", pax: 2, message: "Selamat menempuh hidup baru. Semoga sakinah, mawaddah, warahmah.", createdAt: "2027-05-30T09:12:00Z", hidden: false },
  { id: -2, guestId: null, name: "Bu Ratna", attendance: "tidak", pax: null, message: "Mohon maaf belum bisa hadir. Doa terbaik untuk kalian berdua.", createdAt: "2027-05-29T14:40:00Z", hidden: false },
  { id: -3, guestId: null, name: "Tim Kantor Solo", attendance: "hadir", pax: 5, message: "Ditunggu fotonya! Bahagia selalu.", createdAt: "2027-05-28T08:05:00Z", hidden: false },
];

type Props = {
  inv: string;
  invId: number | null;
  guest: Promise<TamuInfo | null>;
  cx: Cx;
  lang: Lang;
  rupa?: Rupa;
};

/** Form RSVP dan daftar ucapan tamu. Untuk halaman contoh, ucapan diambil dari data contoh. */
export async function Ucapan({ inv, invId, guest, cx, lang, rupa }: Props) {
  const t = COPY[lang];
  const [g, wishes] = await Promise.all([guest, invId ? listWishes(invId, { limit: 100 }) : Promise.resolve(CONTOH)]);
  const previous = g?.attendance ? { attendance: g.attendance, pax: g.pax } : null;
  const hadir = wishes.filter((w) => w.attendance === "hadir").length;
  return (
    <>
      <RsvpForm inv={inv} slug={g?.slug ?? null} defaultName={g?.name ?? ""} previous={previous} cx={cx} lang={lang} rupa={rupa} />
      <div className={cx.wishHeader}>
        <h3 className={cx.wishTitle}>{t.judulUcapan}</h3>
        <p className={cx.wishCount}>{t.jumlahUcapan(wishes.length, hadir)}</p>
      </div>
      {wishes.length === 0 ? (
        <p className={cx.wishEmpty}>{t.kosong}</p>
      ) : (
        <ul className={cx.wishes}>
          {wishes.map((w) => (
            <li key={w.id} className={cx.wish}>
              <span className={cx.avatar} data-tone={tone(w.name)} aria-hidden="true">
                {initials(w.name)}
              </span>
              <div className={cx.bubble}>
                <p className={cx.wishHead}>
                  <span className={cx.wishName}>{w.name}</span>
                  {w.attendance ? (
                    <span className={cx.wishTag} data-att={w.attendance}>
                      {w.attendance === "hadir" ? t.tagHadir : t.tagTidak}
                    </span>
                  ) : null}
                </p>
                <p className={cx.wishMsg}>{w.message}</p>
                <p className={cx.wishTime}>{fmtWaktu.format(new Date(w.createdAt))}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
