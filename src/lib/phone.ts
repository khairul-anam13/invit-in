/** Ubah nomor HP Indonesia ke format 62xxxxxxxxxx. Kembalikan null bila tidak valid. */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  if (digits.length < 9 || digits.length > 15) return null;
  return digits;
}

/** Tampilkan 6281234567890 sebagai 0812-3456-7890. */
export function formatPhone(phone: string | null): string {
  if (!phone) return "";
  const local = phone.startsWith("62") ? "0" + phone.slice(2) : phone;
  return local.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}
