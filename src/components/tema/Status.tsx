import Link from "next/link";
import s from "./status.module.css";

/** Tampil sesaat selama data undangan dimuat. */
export function Memuat() {
  return (
    <div className={s.memuat} role="status" aria-label="Memuat undangan">
      <span className={s.dot} />
    </div>
  );
}

export function TidakAktif({ status }: { status: "draf" | "habis" }) {
  return (
    <main className={s.tutup}>
      <div className={s.card}>
        <p className={s.judul}>{status === "draf" ? "Undangan ini sedang disiapkan." : "Masa tayang undangan ini sudah berakhir."}</p>
        <p className={s.teks}>
          {status === "draf"
            ? "Pengantin belum membagikannya. Coba buka lagi link dari mereka nanti."
            : "Terima kasih sudah berkunjung. Hubungi pengantin kalau Anda masih membutuhkan informasinya."}
        </p>
      </div>
    </main>
  );
}

/** Pita di atas undangan saat pemilik atau klien melihat pratinjau. */
export function PratinjauBar({ alasan, kelola }: { alasan: string; kelola: string }) {
  return (
    <div className={s.bar} role="note">
      <span>Pratinjau: {alasan}</span>
      <Link href={kelola}>Kelola</Link>
    </div>
  );
}
