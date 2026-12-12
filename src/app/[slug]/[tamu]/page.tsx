import { Suspense } from "react";
import type { Metadata } from "next";
import { getGuestBySlug } from "@/lib/guests";
import { invitationMetadata, Memuat, RenderUndangan } from "../render";

export function generateMetadata({ params }: PageProps<"/[slug]/[tamu]">): Promise<Metadata> {
  return params.then(({ slug }) => invitationMetadata(decodeURIComponent(slug)));
}

/** Undangan pribadi: /slug-undangan/nama-tamu-xxxx. Tamu tak dikenal tetap melihat undangan umum. */
export default function UndanganTamu({ params, searchParams }: PageProps<"/[slug]/[tamu]">) {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Isi({ params, searchParams }: Pick<PageProps<"/[slug]/[tamu]">, "params" | "searchParams">) {
  const [{ slug, tamu }, sp] = await Promise.all([params, searchParams]);
  const tema = Array.isArray(sp.tema) ? sp.tema[0] : sp.tema;
  return (
    <RenderUndangan
      slug={decodeURIComponent(slug)}
      tema={tema}
      guest={async (invId) => {
        const g = await getGuestBySlug(invId, decodeURIComponent(tamu));
        return g ? { name: g.name, slug: g.slug, attendance: g.attendance, pax: g.pax } : null;
      }}
    />
  );
}
