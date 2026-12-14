"use client";

const svg = (body: string, vb = "-12 -12 24 24") =>
  "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`);

/** Kuntum melati putih. */
const MELATI = svg(
  `<g fill="#fbfaf1" stroke="#d9d6b8" stroke-width=".6">${[0, 72, 144, 216, 288]
    .map((r) => `<ellipse rx="3.6" ry="7.4" cy="-5.6" transform="rotate(${r})"/>`)
    .join("")}</g><circle r="2.4" fill="#dcdb8e"/>`,
);

const KONFETI = ["#2337ff", "#ff8ad1", "#e9f55a", "#ffffff", "#15131a"].map((c, i) =>
  i % 2 === 0
    ? svg(`<rect x="-5" y="-9" width="10" height="18" rx="1.5" fill="${c}"/>`)
    : svg(`<circle r="7" fill="${c}"/>`),
);

const KELOPAK = ["#f2b5a7", "#e88d8d", "#fbe3c0"].map((c) =>
  svg(`<path d="M0-10C7-6 7 4 0 10C-7 4-7-6 0-10Z" fill="${c}"/>`),
);

const PIKSEL = ["#e8437f", "#6fd3c4", "#ffc94d"].map((c) =>
  svg(`<path shape-rendering="crispEdges" d="M-9-9h6v3h6v-3h6v3h3v6h-3v3h-3v3h-3v3h-6v-3h-3v-3h-3v-3h-3v-6h3z" fill="${c}"/>`),
);

export type Rupa = "melati" | "konfeti" | "kelopak" | "piksel";

/**
 * Taburan dari atas layar: melati, konfeti, atau kelopak.
 * Elemen dibuat langsung lalu dibuang lagi, tanpa pustaka animasi.
 */
export function sawurKembang(count = 28, rupa: Rupa = "melati") {
  if (typeof document === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const pool = rupa === "konfeti" ? KONFETI : rupa === "kelopak" ? KELOPAK : rupa === "piksel" ? PIKSEL : [MELATI];
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:60";
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const size = (rupa === "konfeti" ? 9 : 14) + Math.random() * 16;
    const dur = 2.6 + Math.random() * 2.2;
    const drift = (Math.random() - 0.5) * 120;
    el.style.cssText = [
      "position:absolute",
      "top:-40px",
      `left:${Math.random() * 100}%`,
      `width:${size}px`,
      `height:${size}px`,
      `background:url("${pool[i % pool.length]}") center/contain no-repeat`,
      `--drift:${drift}px`,
      `--spin:${(Math.random() - 0.5) * 720}deg`,
      `animation:sawur ${dur}s cubic-bezier(.3,.1,.6,1) ${Math.random() * 0.9}s forwards`,
    ].join(";");
    layer.appendChild(el);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 6000);
}
