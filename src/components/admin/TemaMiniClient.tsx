import type { TemaInfo } from "@/lib/tema";
import s from "./admin.module.css";

/** Sama dengan TemaMini, untuk dipakai di komponen klien. */
export function TemaMiniClient({ t }: { t: TemaInfo }) {
  const [bg, fg, a1, a2] = t.warna;
  return (
    <span className={s.mini} style={{ background: bg, color: fg }} aria-hidden="true">
      <span className={s.miniJudul} style={{ background: fg }} />
      <span className={s.miniJudul2} style={{ background: fg }} />
      <span className={s.miniAksen} style={{ background: a1 }} />
      <span className={s.miniAksen2} style={{ background: a2 }} />
    </span>
  );
}
