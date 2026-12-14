import { Suspense } from "react";
import { requireInvitation } from "@/lib/admin";
import { temaInfo } from "@/lib/tema";
import { FotoEditor } from "@/components/kelola/FotoEditor";
import { IsiEditor } from "@/components/kelola/IsiEditor";
import s from "@/components/kelola/kelola.module.css";

export default function IsiPage({ params }: PageProps<"/kelola/[slug]/isi">) {
  return (
    <main className={s.main}>
      <h1 className={s.h1}>Isi undangan</h1>
      <Suspense fallback={<p className={s.muted}>Memuat…</p>}>
        <Data params={params} />
      </Suspense>
    </main>
  );
}

async function Data({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { inv } = await requireInvitation(decodeURIComponent(slug));
  const tema = temaInfo(inv.theme);
  return (
    <>
      <p className={s.muted}>
        Tema: <b>{tema.nama}</b> ({tema.gaya}).{" "}
        <a href={`/${inv.slug}`} target="_blank" rel="noopener">
          Lihat hasilnya
        </a>
      </p>
      <FotoEditor inv={inv.slug} foto={inv.content.foto} dipakai={Boolean(tema.foto)} />
      <IsiEditor inv={inv.slug} konten={inv.content} aksenBawaan={tema.warna[2]} />
    </>
  );
}
