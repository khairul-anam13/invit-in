/**
 * Janur melengkung: tiang bambu yang melengkung di depan rumah hajat,
 * dengan juntai daun kelapa muda. Digambar dari kurva Bezier supaya ringan.
 */
type Pt = [number, number];

const P0: Pt = [-24, 282];
const P1: Pt = [30, 40];
const P2: Pt = [250, -18];
const P3: Pt = [372, 92];

function bezier(t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [
    a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0],
    a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1],
  ];
}

const r = (n: number) => Math.round(n * 10) / 10;

function buildFringe(): string {
  const parts: string[] = [];
  const steps = 44;
  for (let i = 0; i <= steps; i++) {
    const t = 0.16 + (i / steps) * 0.8;
    const [x, y] = bezier(t);
    const wave = Math.abs(Math.sin(i * 1.9));
    const len = 9 + wave * 15 + t * 14;
    const sway = (i % 2 === 0 ? 1.5 : -1) + t * 2;
    parts.push(`M${r(x)} ${r(y + 3)}q${r(sway)} ${r(len / 2)} ${r(sway * 1.6)} ${r(len)}`);
  }
  return parts.join("");
}

function buildTail(): string {
  const [x, y] = P3;
  const strands = [
    [-7, 74], [-3, 96], [1, 118], [5, 88], [9, 66],
  ];
  return strands
    .map(([dx, len]) => `M${x + dx / 3} ${y + 14}c${dx} ${len * 0.35} ${dx * 2.2} ${len * 0.7} ${dx * 1.4} ${len}`)
    .join("");
}

const POLE = `M${P0.join(" ")}C${P1.join(" ")} ${P2.join(" ")} ${P3.join(" ")}`;
const FRINGE = buildFringe();
const TAIL = buildTail();

export function Janur({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d={POLE} fill="none" stroke="var(--janur-tua)" strokeWidth="5" strokeLinecap="round" />
      <path d={POLE} fill="none" stroke="var(--janur)" strokeWidth="1.4" strokeLinecap="round" transform="translate(0 -1.5)" />
      <path d={FRINGE} fill="none" stroke="var(--janur)" strokeWidth="2.2" strokeLinecap="round" />
      <path d={TAIL} fill="none" stroke="var(--janur)" strokeWidth="2" strokeLinecap="round" />
      <g transform={`translate(${P3[0]} ${P3[1] + 6}) rotate(45)`}>
        <rect x="-8" y="-8" width="16" height="16" fill="var(--janur)" />
        <path d="M-8 0H8M0 -8V8" stroke="var(--janur-tua)" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
