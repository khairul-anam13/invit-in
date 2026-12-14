import s from "./boncengan.module.css";

/** Mempelai berboncengan. Menghadap kanan; putaran roda ikut variabel --w dari Panggung. */
export function Skuter({ className }: { className?: string }) {
  return (
    <svg viewBox="-34 4 236 160" className={`${s.skuter} ${className ?? ""}`} aria-hidden="true">
      <defs>
        <linearGradient id="bc-sorot">
          <stop offset="0" stopColor="#fff2ab" />
          <stop offset="1" stopColor="#fff2ab" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M152 58 330 40V118L152 70Z" fill="url(#bc-sorot)" className={s.sorot} />
      <g className={s.asap}>
        <circle cx="-2" cy="138" r="6" />
        <circle cx="-2" cy="138" r="8" />
        <circle cx="-2" cy="138" r="5" />
      </g>
      {/* kaleng yang diseret */}
      <g className={s.kaleng}>
        <path d="M18 126-12 148M20 128-24 156" fill="none" stroke="#1f2a52" strokeWidth="1.6" />
        <rect x="-20" y="143" width="14" height="10" rx="2" fill="#c9d3dd" transform="rotate(-14 -13 148)" />
        <rect x="-33" y="151" width="13" height="10" rx="2" fill="#ff8fa8" transform="rotate(9 -26 156)" />
      </g>
      <g className={s.badan}>
        {/* kerudung tertiup angin */}
        <path d="M50 36C34 32 24 46 4 38C14 52 10 60 22 62C38 62 48 56 54 48Z" className={s.kerudung} />
        {/* skuter */}
        <path d="M152 136 138 88" stroke="#1f2a52" strokeWidth="7" strokeLinecap="round" />
        <path d="M22 130C18 104 34 92 62 90L98 92C106 92 108 99 106 107L102 128H126C134 112 134 92 130 70L141 66C149 92 149 120 139 142H76C74 122 62 114 48 114C34 114 25 120 22 130Z" className={s.cat} />
        <path d="M126 142C129 114 150 108 164 116C172 121 176 128 177 136C168 126 142 126 134 142Z" className={s.cat} />
        <path d="M32 110C40 100 56 98 74 99" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".75" />
        <path d="M134 68 124 56" stroke="#1f2a52" strokeWidth="6" strokeLinecap="round" />
        <circle cx="144" cy="64" r="9" fill="#1f2a52" />
        <circle cx="147" cy="64" r="6.5" fill="#fff3b8" />
        <circle cx="22" cy="114" r="5" fill="#e0243a" />
        <rect x="34" y="82" width="68" height="11" rx="5.5" fill="#1f2a52" />
        {/* mempelai perempuan */}
        <path d="M42 82H78L92 106C88 118 72 122 58 118Z" fill="#ff8fa8" />
        <path d="M43 85C40 62 48 50 61 49C73 50 78 62 77 85Z" fill="#ffffff" />
        <circle cx="62" cy="36" r="12.5" fill="#d99a73" />
        <path d="M47 38A16 16 0 0 1 79 33L80 37H62L52 44Z" className={s.helmKedua} />
        {/* mempelai laki-laki */}
        <path d="M86 84 114 92 110 128" fill="none" stroke="#1f2a52" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M104 127H121C124 127 125 133 122 133H104Z" fill="#141b38" />
        <path d="M74 86C71 62 78 45 93 43C106 44 110 55 108 68L104 88Z" fill="#33458a" />
        <circle cx="97" cy="28" r="13.5" fill="#c98a62" />
        <path d="M81 30A17 17 0 0 1 115 25L116 29H98L88 36Z" className={s.helm} />
        <path d="M95 55C103 64 113 64 126 58" fill="none" stroke="#33458a" strokeWidth="10" strokeLinecap="round" />
        <circle cx="127" cy="57" r="5" fill="#c98a62" />
        {/* tangan memeluk */}
        <path d="M62 60C70 72 82 74 98 68" fill="none" stroke="#f1f3fa" strokeWidth="8.5" strokeLinecap="round" />
        <circle cx="99" cy="67.5" r="4.6" fill="#d99a73" />
      </g>
      {[48, 152].map((x) => (
        <g key={x} transform={`translate(${x} 142)`}>
          <circle r="20" fill="#1f2a52" />
          <g className={s.roda}>
            <circle r="12" fill="#fff" />
            <path d="M0-12V12M-10.4-6 10.4 6M-10.4 6 10.4-6" stroke="#1f2a52" strokeWidth="2.2" />
          </g>
          <circle r="4" className={s.cat} />
        </g>
      ))}
    </svg>
  );
}
