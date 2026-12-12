"use client";

import { useSyncExternalStore } from "react";
import { store } from "../shared/store";
import { BINTANG, BUKIT_DEKAT, BUKIT_JAUH, BUKIT_TENGAH, SEMAK } from "./layers";
import s from "./diorama.module.css";

type Props = { a: string; b: string; tanggal: string };

/**
 * Diorama kertas berlapis. Setiap lapisan bergeser sesuai kedalamannya saat HP dimiringkan,
 * dan lapisan berdiri satu per satu seperti buku pop-up setelah amplop dibuka.
 */
export function Panggung({ a, b, tanggal }: Props) {
  const { opened } = useSyncExternalStore(store.subscribe, store.get, store.server);
  return (
    <header className={s.panggung} data-buka={opened || undefined}>
      <div className={s.lapis} style={{ "--dalam": 0.15 } as React.CSSProperties} aria-hidden="true">
        <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMin slice" className={s.langitSvg}>
          {BINTANG.map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className={s.bintang} />
          ))}
          <circle cx="292" cy="150" r="42" className={s.bulan} />
        </svg>
      </div>
      <Bukit d={BUKIT_JAUH} kelas={s.bukit1} dalam={0.35} urut={0} />
      <Bukit d={BUKIT_TENGAH} kelas={s.bukit2} dalam={0.6} urut={1} />
      <div className={`${s.lapis} ${s.lapisNama}`} style={{ "--dalam": 0.75 } as React.CSSProperties}>
        <div className={s.naik} style={{ "--urut": 2 } as React.CSSProperties}>
          <p className={s.heroKecil}>Undangan pernikahan</p>
          <h1 className={s.heroNama}>
            <span>{a}</span>
            <span className={s.heroDan}>&amp;</span>
            <span>{b}</span>
          </h1>
          <p className={s.heroTanggal}>{tanggal}</p>
        </div>
      </div>
      <Bukit d={BUKIT_DEKAT} kelas={s.bukit3} dalam={1} urut={3} />
      <Bukit d={SEMAK} kelas={s.bukit4} dalam={1.4} urut={4} />
      <p className={s.petunjuk} aria-hidden="true">
        Miringkan HP
      </p>
    </header>
  );
}

function Bukit({ d, kelas, dalam, urut }: { d: string; kelas: string; dalam: number; urut: number }) {
  return (
    <div className={s.lapis} style={{ "--dalam": dalam } as React.CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className={`${s.bukit} ${s.naik}`} style={{ "--urut": urut } as React.CSSProperties}>
        <path d={d} className={kelas} />
      </svg>
    </div>
  );
}
