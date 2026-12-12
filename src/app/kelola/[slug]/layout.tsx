import { Suspense } from "react";
import { Nav } from "@/components/kelola/Nav";
import { requireInvitation } from "@/lib/admin";
import { judulPasangan } from "@/lib/konten";
import s from "@/components/kelola/kelola.module.css";

export default function KelolaUndanganLayout({ children, params }: LayoutProps<"/kelola/[slug]">) {
  return (
    <>
      <Suspense fallback={<header className={s.top} />}>
        <NavData params={params} />
      </Suspense>
      {children}
    </>
  );
}

async function NavData({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { inv, session } = await requireInvitation(decodeURIComponent(slug));
  return <Nav inv={inv.slug} judul={judulPasangan(inv.content)} owner={session.role === "owner"} />;
}
