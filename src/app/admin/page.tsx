import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { TemaMiniClient } from "@/components/admin/TemaMiniClient";
import { requireOwner } from "@/lib/admin";
import { hariIni, listInvitations, type InvitationSummary } from "@/lib/invitations";
import { formatTanggal, judulPasangan, tanggalUtama } from "@/lib/konten";
import { temaInfo } from "@/lib/tema";
import a from "@/components/admin/admin.module.css";
import s from "@/components/kelola/kelola.module.css";

const rp = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

const FILTER = [
  { id: "", label: "Semua" },
  { id: "aktif", label: "Tayang" },
  { id: "draf", label: "Draf" },
  { id: "habis", label: "Selesai atau nonaktif" },
  { id: "belum-lunas", label: "Belum lunas" },
] as const;

type Kondisi = "aktif" | "draf" | "nonaktif" | "habis";

function kondisi(inv: InvitationSummary, today: string): Kondisi {
  if (inv.status === "aktif" && inv.activeUntil && inv.activeUntil < today) return "habis";
  return inv.status;
}

const LABEL: Record<Kondisi, string> = { aktif: "Tayang", draf: "Draf", nonaktif: "Nonaktif", habis: "Masa tayang habis" };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main className={s.main}>
      <div className={a.kepala}>
        <h1 className={s.h1}>Undangan klien</h1>
        <Link href="/admin/baru" className={s.btn}>
          Buat undangan
        </Link>
      </div>
      <Suspense fallback={<p className={s.muted}>Memuat…</p>}>
        <Daftar searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Daftar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOwner();
  await connection();
  const [list, sp] = await Promise.all([listInvitations(), searchParams]);
  const f = typeof sp.f === "string" ? sp.f : "";
  const today = hariIni();
  const dalam14 = hariIni(14);

  const tayang = list.filter((i) => kondisi(i, today) === "aktif");
  const lunas = list.filter((i) => i.paid).reduce((n, i) => n + i.price, 0);
  const piutang = list.filter((i) => !i.paid).reduce((n, i) => n + i.price, 0);
  const segeraHabis = tayang.filter((i) => i.activeUntil && i.activeUntil <= dalam14).length;

  const shown = list.filter((i) => {
    const k = kondisi(i, today);
    if (f === "aktif") return k === "aktif";
    if (f === "draf") return k === "draf";
    if (f === "habis") return k === "habis" || k === "nonaktif";
    if (f === "belum-lunas") return !i.paid;
    return true;
  });

  return (
    <>
      <div className={`${s.stats} ${a.stats4}`}>
        <div className={s.stat}>
          <b>{tayang.length}</b>
          <span>sedang tayang</span>
        </div>
        <div className={s.stat}>
          <b>{segeraHabis}</b>
          <span>habis dalam 14 hari</span>
        </div>
        <div className={s.stat}>
          <b>{rp.format(lunas)}</b>
          <span>sudah dibayar</span>
        </div>
        <div className={s.stat}>
          <b>{rp.format(piutang)}</b>
          <span>belum dibayar</span>
        </div>
      </div>

      <nav className={a.filter} aria-label="Saring undangan">
        {FILTER.map((x) => (
          <Link key={x.id} href={x.id ? `/admin?f=${x.id}` : "/admin"} aria-current={f === x.id ? "page" : undefined}>
            {x.id ? x.label : `${x.label} (${list.length})`}
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className={s.empty}>
          {list.length === 0 ? "Belum ada undangan. Buat undangan pertama untuk klien Anda." : "Tidak ada undangan di saringan ini."}
        </p>
      ) : (
        <ul className={a.daftar}>
          {shown.map((inv) => {
            const k = kondisi(inv, today);
            const tema = temaInfo(inv.theme);
            const iso = tanggalUtama(inv.content);
            return (
              <li key={inv.id} className={a.undangan}>
                <TemaMiniClient t={tema} />
                <div className={a.undanganJudul}>
                  <span className={a.undanganNama}>{judulPasangan(inv.content) || inv.slug}</span>
                  <span className={a.status} data-s={k}>
                    {LABEL[k]}
                  </span>
                </div>
                <p className={a.undanganMeta}>
                  {inv.clientName || "Tanpa nama klien"}, tema {tema.nama}
                  {iso ? `, acara ${formatTanggal(iso)}` : ""}
                  {inv.activeUntil ? `, tayang sampai ${formatTanggal(inv.activeUntil)}` : ""}
                </p>
                <p className={a.angka}>
                  <span>
                    {inv.price ? rp.format(inv.price) : "Gratis"}{" "}
                    {inv.price > 0 && <span className={inv.paid ? a.lunas : a.belumLunas}>{inv.paid ? "lunas" : "belum lunas"}</span>}
                  </span>
                  <span>
                    <b>{inv.guestCount}</b> tamu, <b>{inv.sentCount}</b> terkirim, <b>{inv.openedCount}</b> dibuka
                  </span>
                  <span>
                    <b>{inv.hadirPax}</b> orang akan hadir
                  </span>
                </p>
                <div className={a.undanganAksi}>
                  <Link href={`/admin/undangan/${inv.id}`} className={s.btn}>
                    Atur
                  </Link>
                  <Link href={`/kelola/${inv.slug}`} className={s.btnGhost}>
                    Tamu
                  </Link>
                  <Link href={`/kelola/${inv.slug}/isi`} className={s.btnGhost}>
                    Isi
                  </Link>
                  <a href={`/${inv.slug}`} target="_blank" rel="noopener" className={s.btnGhost}>
                    Lihat
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
