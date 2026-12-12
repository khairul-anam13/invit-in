import { Suspense } from "react";
import { requireInvitation } from "@/lib/admin";
import { listWishes } from "@/lib/wishes";
import { WishModeration } from "@/components/kelola/WishModeration";
import s from "@/components/kelola/kelola.module.css";

export default function UcapanPage({ params }: PageProps<"/kelola/[slug]/ucapan">) {
  return (
    <main className={s.main}>
      <h1 className={s.h1}>Ucapan dan konfirmasi</h1>
      <p className={s.muted}>Ucapan yang disembunyikan tidak tampil di halaman undangan.</p>
      <Suspense fallback={<p className={s.muted}>Memuat…</p>}>
        <Data params={params} />
      </Suspense>
    </main>
  );
}

async function Data({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { inv } = await requireInvitation(decodeURIComponent(slug));
  const wishes = await listWishes(inv.id, { includeHidden: true, limit: 1000 });
  return <WishModeration inv={inv.slug} wishes={wishes} />;
}
