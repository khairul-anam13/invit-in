import { Suspense } from "react";
import { baseUrl, requireInvitation } from "@/lib/admin";
import { gatewayReady } from "@/lib/fonnte";
import { formatTanggal, namaHari, judulPasangan, tanggalUtama } from "@/lib/konten";
import { TemplateEditor } from "@/components/kelola/TemplateEditor";
import s from "@/components/kelola/kelola.module.css";

export default function PesanPage({ params }: PageProps<"/kelola/[slug]/pesan">) {
  return (
    <main className={s.main}>
      <h1 className={s.h1}>Pesan WhatsApp</h1>
      <Suspense fallback={<p className={s.muted}>Memuat…</p>}>
        <Data params={params} />
      </Suspense>
    </main>
  );
}

async function Data({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { inv } = await requireInvitation(decodeURIComponent(slug));
  const base = await baseUrl();
  const ready = gatewayReady();
  const iso = tanggalUtama(inv.content);
  return (
    <>
      <div className={s.panel} style={{ marginTop: "1rem" }}>
        <div className={s.panelBody} style={{ paddingTop: "1rem" }}>
          {ready ? (
            <p>
              <span className={s.ok}>Kirim otomatis aktif</span> lewat Fonnte. Pilih tamu di halaman Tamu, lalu tekan
              Kirim otomatis.
            </p>
          ) : (
            <>
              <p>
                <b>Kirim otomatis belum aktif.</b> Untuk sekarang pesan dikirim lewat tombol Kirim WA: WhatsApp terbuka
                dengan pesan sudah terisi, tinggal tekan kirim.
              </p>
              <p className={`${s.small} ${s.muted}`}>
                Untuk kirim otomatis tanpa membuka WhatsApp satu per satu: daftar di fonnte.com, sambungkan nomor
                WhatsApp pengirim, lalu isi token ke <span className={s.code}>FONNTE_TOKEN</span> di pengaturan
                server dan jalankan ulang aplikasi.
              </p>
            </>
          )}
        </div>
      </div>
      <TemplateEditor
        inv={inv.slug}
        initial={inv.waTemplate}
        sample={{
          link: `${base}/${inv.slug}/bp-darmo-lan-ibu-x1y2`,
          pasangan: judulPasangan(inv.content),
          tanggal: iso ? `${namaHari(iso)}, ${formatTanggal(iso)}` : "",
        }}
      />
    </>
  );
}
