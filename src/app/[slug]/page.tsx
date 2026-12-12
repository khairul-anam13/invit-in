import { Suspense } from "react";
import type { Metadata } from "next";
import { invitationMetadata, Memuat, RenderUndangan } from "./render";

export function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  return params.then(({ slug }) => invitationMetadata(decodeURIComponent(slug)));
}

/** Undangan umum. Nama tamu bisa ditempel lewat ?to=Nama untuk dibagikan cepat. */
export default function UndanganUmum({ params, searchParams }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Isi({ params, searchParams }: Pick<PageProps<"/[slug]">, "params" | "searchParams">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const name = first(sp.to)?.trim().slice(0, 80);
  return (
    <RenderUndangan
      slug={decodeURIComponent(slug)}
      tema={first(sp.tema)}
      guest={async () => (name ? { name, slug: null, attendance: null, pax: null } : null)}
    />
  );
}
