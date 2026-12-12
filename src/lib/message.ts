export const DEFAULT_TEMPLATE = `Kepada Yth.
{nama}

Assalamu'alaikum Wr. Wb.

Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami:

*{pasangan}*
{tanggal}

Undangan lengkap dan konfirmasi kehadiran:
{link}

Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Wassalamu'alaikum Wr. Wb.`;

export type MessageData = {
  nama: string;
  link: string;
  kelompok?: string | null;
  pasangan?: string;
  tanggal?: string;
};

export function renderMessage(template: string, data: MessageData): string {
  return template
    .replaceAll("{nama}", data.nama)
    .replaceAll("{link}", data.link)
    .replaceAll("{kelompok}", data.kelompok ?? "")
    .replaceAll("{pasangan}", data.pasangan ?? "")
    .replaceAll("{tanggal}", data.tanggal ?? "");
}

export function waLink(phone: string | null, text: string): string {
  const base = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function guestUrl(baseUrl: string, invSlug: string, guestSlug: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${invSlug}/${guestSlug}`;
}
