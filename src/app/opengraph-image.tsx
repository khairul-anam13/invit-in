import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";
import { TEMA } from "@/lib/tema";

export const alt = `${BRAND}, undangan pernikahan digital`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f3f3f0", color: "#1b1d22" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "80px 88px 0" }}>
          <div style={{ fontSize: 40 }}>{BRAND}</div>
          <div style={{ fontSize: 76, lineHeight: 1.1, marginTop: 24 }}>Undangan pernikahan digital</div>
          <div style={{ fontSize: 34, marginTop: 24, color: "#4a4e57" }}>{`${TEMA.length} tema, satu link untuk setiap tamu`}</div>
        </div>
        <div style={{ display: "flex", height: 90 }}>
          {TEMA.map((t) => (
            <div key={t.id} style={{ flex: 1, background: t.warna[0], display: "flex" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
