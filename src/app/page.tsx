import Link from "next/link";
import { youngSerif } from "@/components/fonts";
import { BRAND } from "@/lib/brand";
import { namaMusik } from "@/lib/konten";
import { TEMA } from "@/lib/tema";
import s from "@/components/katalog/katalog.module.css";

const kontak = process.env.NEXT_PUBLIC_KONTAK_WA?.replace(/\D/g, "");

/** Katalog tema untuk calon klien. Halaman statis, tanpa data klien. */
export default function Katalog() {
  return (
    <main className={`${s.page} ${youngSerif.variable}`}>
      <header className={s.kepala}>
        <p className={s.merek}>{BRAND}</p>
        <h1 className={s.judul}>Undangan pernikahan yang dibuka tamu dari HP, satu link untuk setiap nama.</h1>
        <p className={s.lead}>
          Tamu menerima undangan lewat WhatsApp dengan namanya sendiri, membuka peta ke lokasi, lalu mengonfirmasi
          kehadiran. Anda melihat siapa yang sudah membuka dan berapa orang yang akan datang.
        </p>
        <div className={s.aksi}>
          <a href="#tema" className={s.tombol}>
            Pilih tema
          </a>
          {kontak && (
            <a
              href={`https://wa.me/${kontak}?text=${encodeURIComponent(`Halo ${BRAND}, saya ingin memesan undangan digital.`)}`}
              className={s.tombolGaris}
              target="_blank"
              rel="noopener noreferrer"
            >
              Pesan lewat WhatsApp
            </a>
          )}
        </div>
      </header>

      <section id="tema" aria-label="Tema undangan">
        {TEMA.map((t, i) => {
          const [bg, fg, a1, a2] = t.warna;
          return (
            <article
              key={t.id}
              className={s.pita}
              style={{ "--bg": bg, "--fg": fg, "--a1": a1, "--a2": a2 } as React.CSSProperties}
            >
              <div className={s.pitaIsi}>
                <p className={s.pitaNomor}>
                  {String(i + 1).padStart(2, "0")} / {String(TEMA.length).padStart(2, "0")}
                </p>
                <h2 className={s.pitaNama}>{t.nama}</h2>
                <p className={s.pitaGaya}>{t.gaya}</p>
                <p className={s.pitaRingkas}>{t.ringkas}</p>
                <p className={s.pitaMusik}>Musik: {namaMusik(t.musik).toLowerCase()}</p>
                <Link href={`/demo/${t.id}`} className={s.pitaTombol}>
                  Buka contoh {t.nama}
                </Link>
              </div>
              <span className={s.pitaBulat} aria-hidden="true" />
            </article>
          );
        })}
      </section>

      <section className={s.isiPaket} aria-labelledby="paket">
        <h2 id="paket" className={s.h2}>
          Yang Anda dapat di setiap tema
        </h2>
        <ul className={s.daftar}>
          <li>Link pribadi untuk setiap tamu, nama tamu muncul di sampul.</li>
          <li>Kirim massal lewat WhatsApp dari panel kelola, satu per satu atau otomatis.</li>
          <li>Konfirmasi hadir, jumlah orang, dan ucapan tercatat rapi dan bisa diunduh.</li>
          <li>Peta lokasi dengan tombol petunjuk arah, hitung mundur, dan simpan ke kalender.</li>
          <li>Ringan dibuka di HP lama dan sinyal lemah.</li>
        </ul>
      </section>

      <footer className={s.kaki}>
        <p>
          Sudah menyewa? <Link href="/kelola/masuk">Masuk untuk mengelola undangan</Link>.
        </p>
      </footer>
    </main>
  );
}
