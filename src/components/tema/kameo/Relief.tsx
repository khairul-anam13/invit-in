import s from "./kameo.module.css";

const DAUN = "M0 0C5-3 6-11 0-17C-6-11-5-3 0 0Z";
const PITA = "M0 4c-5-7-15-6-15 0s10 7 15 0c5-7 15-6 15 0S5 11 0 4zm-2 3-6 22 5-2 3-14 3 14 5 2-6-22z";
const b1 = (n: number) => Math.round(n * 100) / 100;

/** Karangan daun melingkari medali oval: dua cabang dari pita di bawah, bertemu di atas. */
export function Karangan({ className }: { className?: string }) {
  const n = 22;
  return (
    <svg viewBox="-110 -135 220 270" className={`${s.relief} ${className ?? ""}`} aria-hidden="true">
      {[-1, 1].flatMap((sisi) =>
        Array.from({ length: n }, (_, i) => {
          const u = i / (n - 1);
          const sudut = Math.PI / 2 - sisi * (0.14 + u * (Math.PI - 0.3));
          const x = 92 * Math.cos(sudut);
          const y = 116 * Math.sin(sudut);
          // Arah tumbuh: garis singgung oval, menjauhi pita.
          const arah = (Math.atan2(-sisi * 116 * Math.cos(sudut), sisi * 92 * Math.sin(sudut)) * 180) / Math.PI + 90;
          return (
            <g key={`${sisi}${i}`} transform={`translate(${b1(x)} ${b1(y)}) rotate(${b1(arah)}) scale(${b1(1.25 - u * 0.45)})`}>
              <path d={DAUN} transform="rotate(-38)" />
              <path d={DAUN} transform="rotate(38)" />
              {i % 3 === 1 && <circle r="3" />}
            </g>
          );
        }),
      )}
      <path d={PITA} transform="translate(0 102)" />
    </svg>
  );
}

/** Untaian daun yang menggantung di antara tiga pita, pembatas bagian. */
export function Untai() {
  return (
    <svg viewBox="0 0 320 78" className={`${s.relief} ${s.untai}`} aria-hidden="true">
      {[0, 160].flatMap((x0) =>
        Array.from({ length: 15 }, (_, i) => {
          const u = i / 14;
          const arah = 90 + (Math.atan2(168 * (1 - 2 * u), 144) * 180) / Math.PI;
          return (
            <g
              key={`${x0}-${i}`}
              transform={`translate(${b1(x0 + 8 + u * 144)} ${b1(14 + 168 * u * (1 - u))}) rotate(${b1(arah)}) scale(${b1(0.55 + 2.4 * u * (1 - u))})`}
            >
              <path d={DAUN} transform="rotate(-48)" />
              <path d={DAUN} transform="rotate(48)" />
              {i % 2 === 1 && <circle r="4.2" />}
            </g>
          );
        }),
      )}
      {[16, 160, 304].map((x) => (
        <path key={x} d={PITA} transform={`translate(${x} 8)`} />
      ))}
    </svg>
  );
}
