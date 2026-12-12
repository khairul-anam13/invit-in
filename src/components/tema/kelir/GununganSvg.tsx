/** Gunungan (kayon) sederhana: bentuk daun meruncing, pohon hayat, dan gapura di kaki. */
export function GununganSvg({ className, warna = true }: { className?: string; warna?: boolean }) {
  return (
    <svg viewBox="0 0 100 150" className={className} aria-hidden="true" data-warna={warna || undefined}>
      <path data-k="luar" d="M50 2C61 20 80 42 90 70c7 22 5 40-2 52H12C5 110 3 92 10 70 20 42 39 20 50 2Z" />
      <path data-k="dalam" d="M50 14c9 15 25 34 33 58 6 19 4 34-1 44H18c-5-10-7-25-1-44 8-24 24-43 33-58Z" />
      <path
        data-k="pohon"
        d="M50 118V36M50 98c-9-8-20-6-25 3m25-3c9-8 20-6 25 3M50 80c-8-8-18-7-22 1m22-1c8-8 18-7 22 1M50 62c-6-6-13-5-16 1m16-1c6-6 13-5 16 1M50 46c-4-4-8-3-10 1m10-1c4-4 8-3 10 1"
      />
      {[
        [25, 101], [75, 101], [28, 81], [72, 81], [34, 63], [66, 63], [40, 47], [60, 47], [50, 30],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} data-k="kembang" cx={x} cy={y} r="3" />
      ))}
      <path data-k="gapura" d="M22 122h56v26H22Z" />
      <path data-k="lawang" d="M43 148v-15a7 7 0 0 1 14 0v15Z" />
    </svg>
  );
}
