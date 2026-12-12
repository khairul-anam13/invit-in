import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Tema } from "@/components/tema/Render";
import { Memuat, PratinjauBar, TidakAktif } from "@/components/tema/Status";
import type { TamuInfo } from "@/components/tema/shared/types";
import { canAccess, getSession } from "@/lib/admin";
import { getInvitationCached, hariIni, isPublic } from "@/lib/invitations";
import { dintenPasaran, formatTanggal, judulPasangan, namaHari, pasangan, tanggalUtama } from "@/lib/konten";
import { TEMA_IDS } from "@/lib/tema";

export { Memuat };

export async function invitationMetadata(slug: string): Promise<Metadata> {
  const inv = await getInvitationCached(slug);
  if (!inv) return { title: "Undangan tidak ditemukan" };
  const k = inv.content;
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const jawa = inv.theme === "janur-lurik";
  const title = `${jawa ? "Pawiwahan" : "Pernikahan"} ${judulPasangan(k)}`;
  const { dina, pasaran } = iso ? dintenPasaran(iso) : { dina: "", pasaran: "" };
  const tanggal = iso ? `${jawa ? `${dina} ${pasaran}` : namaHari(iso)}, ${formatTanggal(iso)}` : "";
  return {
    title,
    description: [`${a.nama} dan ${b.nama}.`, tanggal].filter(Boolean).join(" "),
    openGraph: { title, description: tanggal || undefined, type: "website", locale: "id_ID" },
  };
}

/**
 * Isi halaman undangan. Undangan draf atau yang masa tayangnya lewat hanya bisa dilihat
 * pemilik dan klien yang masuk; mereka juga bisa mencoba tema lain lewat ?tema=.
 */
export async function RenderUndangan({
  slug,
  guest,
  tema,
}: {
  slug: string;
  guest: (invId: number) => Promise<TamuInfo | null>;
  tema?: string;
}) {
  const inv = await getInvitationCached(slug);
  if (!inv) notFound();
  await connection();
  const publik = isPublic(inv, hariIni());
  const butuhSesi = !publik || (tema && tema !== inv.theme);
  const session = butuhSesi ? await getSession() : null;
  const boleh = session ? canAccess(session, inv) : false;

  if (!publik && !boleh) return <TidakAktif status={inv.status === "draf" ? "draf" : "habis"} />;

  const temaDipakai = boleh && tema && TEMA_IDS.includes(tema) ? tema : inv.theme;
  const alasan = [
    !publik && (inv.status === "aktif" ? "masa tayang sudah lewat" : `status ${inv.status}`),
    temaDipakai !== inv.theme && `mencoba tema ${temaDipakai}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      {boleh && alasan && <PratinjauBar alasan={alasan} kelola={`/kelola/${inv.slug}`} />}
      <Tema id={temaDipakai} k={inv.content} inv={inv.slug} invId={inv.id} guest={guest(inv.id)} />
    </>
  );
}
