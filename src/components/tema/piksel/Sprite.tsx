import { urai } from "./peta";

/** Peta piksel sebagai SVG: satu path per warna supaya ringan. */
export function Sprite({ peta, className }: { peta: string[]; className?: string }) {
  const { w, h, kotak } = urai(peta);
  const warna = new Map<string, string>();
  for (const k of kotak) warna.set(k.c, `${warna.get(k.c) ?? ""}M${k.x} ${k.y}h${k.w}v1h-${k.w}z`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      {[...warna].map(([c, d]) => (
        <path key={c} d={d} fill={c} />
      ))}
    </svg>
  );
}
