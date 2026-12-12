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
];

export const TEMA_IDS = TEMA.map((t) => t.id);

export function temaInfo(id: string): TemaInfo {
  return TEMA.find((t) => t.id === id) ?? TEMA[0];
}
