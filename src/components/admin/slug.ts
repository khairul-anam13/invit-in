/** Versi klien dari cleanSlug untuk saran alamat. keepDash: biarkan tanda minus di ujung selama mengetik. */
export function cleanSlugClient(raw: string, keepDash = false): string {
  const s = raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 40);
  return keepDash ? s : s.replace(/-+$/, "");
}
