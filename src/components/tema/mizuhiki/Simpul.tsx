import s from "./mizuhiki.module.css";

const KIRI = "M-260 100H100C150 100 205 70 190 38C178 14 140 22 142 60C144 100 180 118 206 160";
const KANAN = "M580 100H220C170 100 115 70 130 38C142 14 180 22 178 60C176 100 140 118 114 160";

/** Simpul mizuhiki. Satu garis digambar tiga kali dengan tebal berbeda supaya tampak seperti untaian tali sejajar. */
export function Simpul({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 170" className={`${s.simpul} ${className ?? ""}`} aria-hidden="true">
      {[KIRI, KANAN].map((d) => (
        <g key={d}>
          <path d={d} pathLength={1} className={s.tali1} />
          <path d={d} pathLength={1} className={s.tali2} />
          <path d={d} pathLength={1} className={s.tali3} />
        </g>
      ))}
    </svg>
  );
}
