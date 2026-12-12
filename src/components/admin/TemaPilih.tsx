import { TEMA } from "@/lib/tema";
import { TemaMiniClient as TemaMini } from "./TemaMiniClient";
import s from "./admin.module.css";

/** Pilihan tema sebagai radio, untuk form buat undangan. */
export function TemaPilih({ name, value }: { name: string; value?: string }) {
  return (
    <div className={s.temaGrid} role="radiogroup" aria-label="Tema">
      {TEMA.map((t) => (
        <label key={t.id} className={s.temaKartu}>
          <input type="radio" name={name} value={t.id} defaultChecked={(value ?? TEMA[0].id) === t.id} />
          <TemaMini t={t} />
          <span className={s.temaNama}>{t.nama}</span>
          <span className={s.temaGaya}>{t.gaya}</span>
          <a href={`/demo/${t.id}`} target="_blank" rel="noopener" className={s.temaDemo}>
            Lihat contoh
          </a>
        </label>
      ))}
    </div>
  );
}
