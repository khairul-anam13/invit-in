/** Bentuk lapisan kertas diorama. viewBox 0 0 400 300, digambar dari bawah. */

function bergelombang(y: number, amp: number, n: number, seed: number) {
  // Tepi bukit: rangkaian kurva halus dengan tinggi berselang-seling.
  let d = `M0 ${y}`;
  const step = 400 / n;
  for (let i = 0; i < n; i++) {
    const x1 = i * step + step / 2;
    const x2 = (i + 1) * step;
    const h = amp * (0.55 + 0.45 * Math.sin(seed + i * 1.7));
    const dir = i % 2 === 0 ? -1 : 1;
    d += ` Q${x1.toFixed(1)} ${(y + dir * h).toFixed(1)} ${x2.toFixed(1)} ${(y + dir * h * 0.25).toFixed(1)}`;
  }
  return `${d} L400 300 L0 300Z`;
}

function semak(y: number) {
  // Tepi depan: daun-daun membulat seperti potongan kertas.
  let d = `M0 300 L0 ${y}`;
  for (let x = 0; x < 400; x += 26) {
    const h = 16 + ((x * 7) % 13);
    d += ` q13 ${-h} 26 0`;
  }
  return `${d} L400 300Z`;
}

export const BUKIT_JAUH = bergelombang(150, 34, 4, 0.4);
export const BUKIT_TENGAH = bergelombang(195, 26, 5, 2.1);
export const BUKIT_DEKAT = bergelombang(236, 20, 4, 4.3);
export const SEMAK = semak(268);

/** Bintang: [x, y, r] dalam viewBox 0 0 400 600. */
export const BINTANG: [number, number, number][] = [
  [36, 60, 1.6], [92, 128, 1.1], [150, 44, 1.3], [210, 96, 0.9], [262, 34, 1.5], [318, 120, 1.2],
  [356, 58, 1], [60, 200, 0.9], [120, 250, 1.2], [300, 210, 1], [370, 260, 1.4], [20, 300, 1],
];
