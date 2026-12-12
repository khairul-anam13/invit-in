import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Tema } from "@/components/tema/Render";
import { DEMO_KONTEN } from "@/content/seed";
import { TEMA, temaInfo, TEMA_IDS } from "@/lib/tema";
import s from "@/components/katalog/katalog.module.css";

export function generateStaticParams() {
  return TEMA.map((t) => ({ tema: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/demo/[tema]">): Promise<Metadata> {
  const { tema } = await params;
  const t = temaInfo(tema);
  return { title: `Contoh tema ${t.nama}`, description: t.ringkas };
}

/** Halaman contoh tema dengan data fiktif. Tidak menyimpan apa pun. */
export default async function DemoTema({ params }: PageProps<"/demo/[tema]">) {
  const { tema } = await params;
  if (!TEMA_IDS.includes(tema)) notFound();
  const t = temaInfo(tema);
  const konten = { ...DEMO_KONTEN, musik: t.musik };
  return (
    <>
      <div className={s.demoBar} role="note">
        <span>
          Contoh tema <b>{t.nama}</b>
        </span>
        <Link href="/#tema">Semua tema</Link>
      </div>
      <Tema
        id={tema}
        k={konten}
        inv="demo"
        invId={null}
        guest={Promise.resolve({ name: "Bp. Darmo sekeluarga", slug: null, attendance: null, pax: null })}
      />
    </>
  );
}
