// Buat foto contoh (siluet) untuk halaman demo: node scripts/foto-contoh.mjs
// sharp ikut terpasang bersama Next.js.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r = (a, b) => a + rnd() * (b - a);

// Siluet setinggi 100 satuan, kaki di y=0, menghadap kanan.
const PRIA = `<g><ellipse cx="2" cy="-92" rx="5.6" ry="6.8"/><path d="M-4-95c0-6 10-8 13-2l-2 2-9 4z"/>
<path d="M-1-88h5v6h-5z"/><path d="M-9-80q2-4 8-4h5q6 0 8 5l1 14-2 18h-20l-2-18z"/>
<path d="M-10-50h19l1 48q4 0 5 2H2L0-38-3 0h-9z"/><path d="M8-80q5 2 7 12l7 14-3 3-9-13z"/></g>`;
const WANITA = `<g><ellipse cx="1.5" cy="-84" rx="5.2" ry="6.4"/><path d="M-6-84c-1-8 10-10 12-4l-6 5-2 8q-5-1-4-9z"/><circle cx="-6.5" cy="-88" r="4"/>
<path d="M-1-80h4v7h-4z"/><path d="M-6-73q6-3 11 0l2 9-3 12q4 6 8 22 5 18 7 30H-19Q-13-32-8-51l-1-12z"/><path d="M4-72q4 2 6 9l8 9-2 3-10-9z"/></g>`;
const orang = (x, y, t, balik, isi, warna) =>
  `<g transform="translate(${x} ${y}) scale(${((balik ? -1 : 1) * t) / 100} ${t / 100})" fill="${warna}">${isi}</g>`;
const grad = (id, stops, extra = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${extra}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const blur = (id, n) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n}"/></filter>`;
const bokeh = (n, x, y, w, h, warna, rr) =>
  Array.from({ length: n }, () => `<circle cx="${r(x, x + w)}" cy="${r(y, y + h)}" r="${r(rr[0], rr[1])}" fill="${warna[Math.floor(rnd() * warna.length)]}" opacity="${r(0.15, 0.6)}"/>`).join("");
const rumput = (w, y, t, n, warna) =>
  `<path stroke="${warna}" stroke-width="3" fill="none" d="${Array.from({ length: n }, () => { const x = r(0, w), k = r(t * 0.4, t); return `M${x} ${y}q${r(-8, 8)} ${-k * 0.6} ${r(-24, 24)} ${-k}`; }).join("")}"/>`;

const ADEGAN = [
  // 1. Berhadapan di pantai, matahari di antara mereka
  [1200, 1500, `<defs>${grad("a", [[0, "#54688a"], [0.4, "#c9928a"], [0.62, "#f6c58b"], [0.64, "#b98276"], [1, "#2c2f42"]])}${blur("b", 60)}${blur("c", 3)}</defs>
  <rect width="1200" height="1500" fill="url(#a)"/><circle cx="600" cy="830" r="260" fill="#ffe2a8" filter="url(#b)"/><circle cx="600" cy="850" r="92" fill="#fff3d2" filter="url(#c)"/>
  <rect y="955" width="1200" height="545" fill="#55485a" opacity=".55"/>${Array.from({ length: 70 }, () => `<rect x="${600 + r(-260, 220)}" y="${r(965, 1240)}" width="${r(20, 120)}" height="3" fill="#ffdfae" opacity="${r(0.1, 0.6)}"/>`).join("")}
  <path d="M0 1270q400-50 1200 10v220H0z" fill="#1d1b26"/>${orang(495, 1330, 700, false, PRIA, "#16141d")}${orang(715, 1335, 665, true, WANITA, "#16141d")}`],
  // 2. Berjalan di ladang
  [1200, 800, `<defs>${grad("a", [[0, "#9db4bd"], [0.55, "#f0dcae"], [1, "#c7a45c"]])}${blur("b", 50)}${blur("c", 7)}</defs>
  <rect width="1200" height="800" fill="url(#a)"/><circle cx="880" cy="330" r="180" fill="#fff4cf" filter="url(#b)"/>
  <path d="M0 470q200-70 420-30t420-20 360 10v370H0z" fill="#7f8a63" filter="url(#c)"/><path d="M0 560q500-60 1200-10v250H0z" fill="#a58b44"/>
  ${orang(420, 640, 250, false, PRIA, "#2b2a22")}${orang(335, 640, 232, false, WANITA, "#f4ead4")}${rumput(1200, 800, 230, 420, "#6b5a27")}${rumput(1200, 800, 150, 420, "#c9ab58")}`],
  // 3. Sepasang cincin
  [1200, 1500, `<defs>${grad("a", [[0, "#2b3a3d"], [1, "#7c8b86"]])}${grad("g", [[0, "#fff1c4"], [0.35, "#c79a4b"], [0.6, "#fbe3a2"], [1, "#7d5622"]], 'x1="0" y1="0" x2="1" y2="1"')}${blur("b", 9)}${blur("c", 34)}${blur("d", 1.5)}</defs>
  <rect width="1200" height="1500" fill="url(#a)"/><g filter="url(#b)">${bokeh(60, 0, 0, 1200, 820, ["#f7dfa6", "#dfe8dc", "#f1b98c"], [24, 92])}</g>
  <path d="M0 1010q600-70 1200 0v490H0z" fill="#d9d4c8" filter="url(#b)"/><ellipse cx="640" cy="1215" rx="430" ry="52" fill="#4c463c" opacity=".5" filter="url(#c)"/>
  <g fill="none" stroke="url(#g)" filter="url(#d)"><ellipse cx="470" cy="1010" rx="196" ry="208" stroke-width="40" transform="rotate(-9 470 1010)"/><ellipse cx="750" cy="1030" rx="172" ry="184" stroke-width="30" transform="rotate(13 750 1030)"/></g>
  <path d="M790 792l42-40 42 40-42 54z" fill="#f3fbff"/><path d="M790 792h84l-42 54z" fill="#b5d2de"/>`],
  // 4. Duduk di ujung dermaga
  [1200, 800, `<defs>${grad("a", [[0, "#c9d8de"], [0.5, "#e9e4dc"], [0.52, "#a9bcc2"], [1, "#5b7480"]])}${blur("b", 10)}</defs>
  <rect width="1200" height="800" fill="url(#a)"/><path d="M0 400q170-90 340-40t380-30 480 60v24H0z" fill="#8fa3a8" filter="url(#b)"/>
  ${Array.from({ length: 90 }, () => `<rect x="${r(0, 1200)}" y="${r(430, 790)}" width="${r(30, 190)}" height="2" fill="#fff" opacity="${r(0.05, 0.3)}"/>`).join("")}
  <path d="M1200 590H560v20h640zM600 610h16v130h-16zM800 610h18v160h-18zM1030 610h20v190h-20z" fill="#2d3538"/>
  <g fill="#23292c"><ellipse cx="640" cy="468" rx="17" ry="20"/><path d="M612 590q-6-70 10-94h36q18 30 14 94z"/><path d="M608 572h26v84h-18z"/><ellipse cx="700" cy="478" rx="16" ry="19"/><path d="M716 470q18 40 4 66l-18-10z"/><path d="M676 592q-4-66 10-88h32q16 28 14 88z"/><path d="M668 574h26v74h-18z"/></g>`],
  // 5. Di depan jendela
  [1200, 1500, `<defs>${grad("a", [[0, "#6f6a66"], [1, "#39342f"]])}${grad("k", [[0, "#fff"], [0.5, "#e3ddd2"], [1, "#fff"]], 'x1="0" y1="0" x2="1" y2="0"')}${blur("b", 46)}${blur("c", 5)}</defs>
  <rect width="1200" height="1500" fill="url(#a)"/><rect x="240" y="110" width="720" height="1130" fill="#fff9ea" filter="url(#b)"/><rect x="270" y="130" width="660" height="1090" fill="#fdf7e8"/>
  <path d="M590 130h20v1090h-20zM270 500h660v16H270zM270 860h660v16H270z" fill="#a79c8b" filter="url(#c)"/>
  <path d="M170 60q90 600 10 1240h210q40-640-60-1240zM1030 60q-90 600-10 1240H810q-40-640 60-1240z" fill="url(#k)" opacity=".82" filter="url(#c)"/>
  <path d="M0 1290h1200v210H0z" fill="#27221e"/>${orang(540, 1370, 860, false, PRIA, "#2a2522")}${orang(735, 1370, 810, true, WANITA, "#f0e8db")}`],
  // 6. Berpayung di bawah lampu kota
  [1200, 800, `<defs>${grad("a", [[0, "#182034"], [0.7, "#3b3550"], [1, "#151724"]])}${blur("b", 5)}</defs>
  <rect width="1200" height="800" fill="url(#a)"/><g filter="url(#b)">${bokeh(95, 0, 90, 1200, 430, ["#ffc46b", "#ff8d63", "#9fc7ff", "#ffe9b8"], [14, 56])}</g>
  <rect y="650" width="1200" height="150" fill="#10121c"/><g filter="url(#b)">${Array.from({ length: 46 }, () => `<rect x="${r(0, 1200)}" y="${r(660, 700)}" width="${r(6, 26)}" height="${r(30, 110)}" fill="#ffc46b" opacity="${r(0.06, 0.32)}"/>`).join("")}</g>
  ${orang(570, 710, 400, false, PRIA, "#0c0d14")}${orang(665, 710, 376, true, WANITA, "#0c0d14")}
  <path d="M618 290v230" stroke="#0c0d14" stroke-width="7"/><path d="M420 330q30-150 198-156 168 6 198 156-34-26-66 0-32-28-66 0-34-28-66 0-34-28-66 0-32-28-66 0-32-26-66 0z" fill="#b3303a"/>`],
];

for (const [i, [w, h, isi]] of ADEGAN.entries()) {
  const bintik = await sharp({ create: { width: w, height: h, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 17 } } }).greyscale().png().toBuffer();
  const dasar = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${isi}</svg>`))
    .flatten({ background: "#888" }).composite([{ input: bintik, blend: "soft-light" }]).png().toBuffer();
  await sharp(dasar).webp({ quality: 68 }).toFile(`public/contoh/contoh-${i + 1}.webp`);
  await sharp(dasar).resize({ width: 480 }).webp({ quality: 65 }).toFile(`public/contoh/contoh-${i + 1}-k.webp`);
}
