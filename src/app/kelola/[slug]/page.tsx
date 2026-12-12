import { Suspense } from "react";
import { baseUrl, requireInvitation } from "@/lib/admin";
import { listGuests } from "@/lib/guests";
import { gatewayReady } from "@/lib/fonnte";
import { formatTanggal, namaHari, judulPasangan, tanggalUtama } from "@/lib/konten";
import { GuestManager } from "@/components/kelola/GuestManager";
import s from "@/components/kelola/kelola.module.css";

export default function KelolaTamuPage({ params }: PageProps<"/kelola/[slug]">) {
  return (
    <main className={s.main}>
      <h1 className={s.h1}>Daftar tamu</h1>
      <Suspense fallback={<p className={s.muted}>Memuat daftar tamu…</p>}>
        <Data params={params} />
      </Suspense>
    </main>
  );
}

async function Data({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { inv } = await requireInvitation(decodeURIComponent(slug));
  const [guests, base] = await Promise.all([listGuests(inv.id), baseUrl()]);
  const iso = tanggalUtama(inv.content);
  return (
    <GuestManager
      inv={inv.slug}
      guests={guests}
      template={inv.waTemplate}
      baseUrl={base}
      gateway={gatewayReady()}
      pasangan={judulPasangan(inv.content)}
      tanggal={iso ? `${namaHari(iso)}, ${formatTanggal(iso)}` : ""}
    />
  );
}
