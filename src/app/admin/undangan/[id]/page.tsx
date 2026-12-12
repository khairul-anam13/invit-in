import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AksesKlien } from "@/components/admin/AksesKlien";
import { HapusForm } from "@/components/admin/HapusForm";
import { SewaForm } from "@/components/admin/SewaForm";
import { TemaPanel } from "@/components/admin/TemaPanel";
import { baseUrl, requireOwner } from "@/lib/admin";
import { getInvitation } from "@/lib/invitations";
import { judulPasangan } from "@/lib/konten";
import a from "@/components/admin/admin.module.css";
import s from "@/components/kelola/kelola.module.css";

export default function DetailUndangan({ params }: PageProps<"/admin/undangan/[id]">) {
  return (
    <main className={s.main}>
      <Suspense fallback={<p className={s.muted}>Memuat…</p>}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const inv = await getInvitation(Number(id));
  if (!inv) notFound();
  const base = await baseUrl();
  const judul = judulPasangan(inv.content);
  return (
    <>
      <div className={a.kepala}>
        <h1 className={s.h1}>{judul}</h1>
        <div className={a.tombolBaris}>
          <a href={`/${inv.slug}`} target="_blank" rel="noopener" className={s.btnGhost}>
            Lihat undangan
          </a>
          <Link href={`/kelola/${inv.slug}/isi`} className={s.btnGhost}>
            Isi undangan
          </Link>
          <Link href={`/kelola/${inv.slug}`} className={s.btn}>
            Daftar tamu
          </Link>
        </div>
      </div>
      <div className={a.detail}>
        <SewaForm
          key={inv.updatedAt}
          base={base}
          inv={{
            id: inv.id,
            slug: inv.slug,
            status: inv.status,
            clientName: inv.clientName,
            clientPhone: inv.clientPhone,
            price: inv.price,
            paid: inv.paid,
            activeUntil: inv.activeUntil,
            notes: inv.notes,
          }}
        />
        <TemaPanel id={inv.id} slug={inv.slug} aktif={inv.theme} />
        <AksesKlien
          id={inv.id}
          slug={inv.slug}
          base={base}
          clientName={inv.clientName}
          clientPhone={inv.clientPhone}
          pasangan={judul}
          adaSandi={inv.hasPassword}
        />
        <HapusForm id={inv.id} slug={inv.slug} />
      </div>
    </>
  );
}
