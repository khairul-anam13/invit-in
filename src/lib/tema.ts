import type { Musik } from "./konten";

export type TemaInfo = {
  id: string;
  nama: string;
  gaya: string;
  ringkas: string;
  /** Warna untuk kartu katalog: latar, teks, aksen, aksen 2. */
  warna: [string, string, string, string];
  musik: Musik;
  bahasa: "jv" | "id";
  /** Tema ini menampilkan foto yang diunggah klien. */
  foto?: true;
};

/** Daftar tema. Komponennya didaftarkan di components/tema/Render.tsx dengan id yang sama. */
export const TEMA: TemaInfo[] = [
  {
    id: "janur-lurik",
    nama: "Janur Lurik",
    gaya: "Jawa klasik",
    ringkas: "Regol dua daun pintu, weton yang berputar, gendhing slendro, dan aksara Jawa yang bisa dibalik.",
    warna: ["#1c2541", "#f3f2e6", "#dcdb8e", "#6e4125"],
    musik: "gamelan",
    bahasa: "jv",
  },
  {
    id: "kelir",
    nama: "Kelir",
    gaya: "Jawa modern",
    ringkas: "Kelir wayang yang diterangi blencong. Gunungan berputar membuka layar, nama mempelai muncul sebagai bayangan.",
    warna: ["#efe2c4", "#2a1f1a", "#a8322a", "#2e6a66"],
    musik: "gamelan",
    bahasa: "id",
  },
  {
    id: "diorama",
    nama: "Diorama",
    gaya: "3D interaktif",
    ringkas: "Amplop 3D yang terbuka, lalu diorama kertas berlapis yang bergerak mengikuti kemiringan HP.",
    warna: ["#2d2a4a", "#fff4e6", "#f0a982", "#c47a8a"],
    musik: "kotak-musik",
    bahasa: "id",
  },
  {
    id: "karcis",
    nama: "Karcis",
    gaya: "Modern catchy",
    ringkas: "Undangan berbentuk tiket. Tamu menyobek karcis untuk masuk dan menggosok kartu untuk melihat tanggal.",
    warna: ["#2337ff", "#ffffff", "#e9f55a", "#ff8ad1"],
    musik: "kotak-musik",
    bahasa: "id",
  },
  {
    id: "surat",
    nama: "Surat",
    gaya: "Sederhana",
    ringkas: "Satu halaman surat yang tenang: tipografi besar, ruang lega, cepat dibuka di HP mana pun.",
    warna: ["#eef0ec", "#1f2421", "#3d6b5a", "#b9c4bc"],
    musik: "kotak-musik",
    bahasa: "id",
  },
  {
    id: "mizuhiki",
    nama: "Mizuhiki",
    gaya: "Jepang modern",
    ringkas: "Amplop pernikahan Jepang dengan simpul tali yang dilepas tamu, nama tegak lurus, dan kotak ramalan omikuji.",
    warna: ["#f2f6f5", "#16233f", "#dc3426", "#f2b8c0"],
    musik: "koto",
    bahasa: "id",
  },
  {
    id: "kameo",
    nama: "Kameo",
    gaya: "Klasik estetik",
    ringkas: "Relief porselen putih di atas biru. Liontin terbuka di awal, medali mempelai bisa dibalik.",
    warna: ["#527599", "#ffffff", "#f4e6c0", "#2c4660"],
    musik: "kotak-musik",
    bahasa: "id",
    foto: true,
  },
  {
    id: "boncengan",
    nama: "Boncengan",
    gaya: "Animasi vektor",
    ringkas: "Mempelai berboncengan skuter dari pagi sampai malam. Perjalanannya maju saat tamu menggulir layar.",
    warna: ["#9fdcf2", "#1f2a52", "#ff6a3d", "#ffd34e"],
    musik: "kotak-musik",
    bahasa: "id",
  },
  {
    id: "piksel",
    nama: "Piksel",
    gaya: "Pixel love",
    ringkas: "Layar judul 8-bit, kartu pemain mempelai, dan permainan lompat untuk mempertemukan mereka.",
    warna: ["#ffd9ea", "#3a2560", "#d1296a", "#6fd3c4"],
    musik: "chip",
    bahasa: "id",
  },
  {
    id: "klise",
    nama: "Klise",
    gaya: "Fotografi",
    ringkas: "Foto Anda jadi bintangnya. Rana kamera membuka undangan, foto tercetak pelan saat digulir, dan lembar kontaknya bisa diperbesar.",
    warna: ["#d5d8da", "#15181b", "#c9281c", "#8b9298"],
    musik: "kotak-musik",
    bahasa: "id",
    foto: true,
  },
];

export const TEMA_IDS = TEMA.map((t) => t.id);

export function temaInfo(id: string): TemaInfo {
  return TEMA.find((t) => t.id === id) ?? TEMA[0];
}
