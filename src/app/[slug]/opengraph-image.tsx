import { ImageResponse } from "next/og";
import { getInvitationCached } from "@/lib/invitations";
import { dintenPasaran, formatTanggal, namaHari, pasangan, tanggalUtama } from "@/lib/konten";
import { temaInfo } from "@/lib/tema";

export const alt = "Undangan pernikahan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Gambar pratinjau link (WhatsApp, Telegram) dengan warna tema undangan. */
export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await getInvitationCached(decodeURIComponent(slug));
  const [bg, fg, accent, accent2] = temaInfo(inv?.theme ?? "").warna;
  if (!inv) {
    return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", background: bg }} />, size);
  }
  const k = inv.content;
  const [a, b] = pasangan(k);
  const iso = tanggalUtama(k);
  const jawa = inv.theme === "janur-lurik";
  const { dina, pasaran } = iso ? dintenPasaran(iso) : { dina: "", pasaran: "" };
  const tanggal = iso ? `${jawa ? `${dina} ${pasaran}` : namaHari(iso)}, ${formatTanggal(iso)}` : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: bg, color: fg }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "72px 88px 0" }}>
          <div style={{ fontSize: 34, color: accent }}>{jawa ? "Pawiwahan" : "Undangan pernikahan"}</div>
          <div style={{ fontSize: 96, lineHeight: 1.05, marginTop: 18 }}>{a.nama}</div>
          <div style={{ fontSize: 40, color: accent, margin: "10px 0 6px 4px" }}>&amp;</div>
          <div style={{ fontSize: 96, lineHeight: 1.05 }}>{b.nama}</div>
          <div style={{ fontSize: 36, marginTop: 36, opacity: 0.8 }}>{tanggal}</div>
        </div>
        <div style={{ display: "flex", height: 28 }}>
          <div style={{ flex: 3, background: accent, display: "flex" }} />
          <div style={{ flex: 1, background: accent2, display: "flex" }} />
          <div style={{ flex: 2, background: fg, display: "flex" }} />
        </div>
      </div>
    ),
    size,
  );
}
