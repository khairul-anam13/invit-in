import type { Konten } from "@/lib/konten";

/** Undangan klien pertama, dipakai saat database masih kosong. */
export const SEED_SRI_AGUS: Konten = {
  urutan: "wanita",
  wanita: {
    gelar: "Rr.",
    nama: "Sri Handayani",
    panggilan: "Sri",
    aksara: "ꦱꦿꦶ",
    orangTua: "Putri Bp. Nyono (Hadi Wiyono) lan Ibu Narmi",
    alamat: "Blorong RT 02 RW 03, Blorong,\nJumantono, Karanganyar",
  },
  pria: {
    gelar: "Bg.",
    nama: "Agus Purwanto",
    panggilan: "Agus",
    aksara: "ꦲꦒꦸꦱ꧀",
    orangTua: "Putra Bp. Anton Purwanto lan Ibu Tarmi",
    alamat: "Ngasem RT 02 RW 11, Bolong,\nKaranganyar, Karanganyar",
  },
  acara: [
    {
      nama: "Ijab Qobul",
      keterangan: "Akad nikah",
      tanggal: "2026-12-20",
      mulai: "08:00",
      selesai: "",
      tempat: "Blorong RT 02 RW 03, Blorong, Jumantono",
    },
    {
      nama: "Pahargyan",
      keterangan: "Resepsi",
      tanggal: "2026-12-20",
      mulai: "13:00",
      selesai: "Selesai",
      tempat: "Blorong RT 02 RW 03, Blorong, Jumantono, Karanganyar",
    },
  ],
  lokasi: {
    nama: "Griya Bp. Nyono (Hadi Wiyono)",
    alamat: "Blorong RT 02 RW 03, Blorong, Jumantono, Karanganyar",
    lat: -7.643329034079686,
    lng: 110.98487141946822,
    embed:
      "https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d295.7410313347611!2d110.98487141946822!3d-7.643329034079686!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sid!2sid!4v1797019300904!5m2!1sid!2sid",
  },
  zona: "WIB",
  salamIslami: true,
  pembuka:
    "Kanthi nyuwun sih rahmat saha ridhonipun Gusti Allah SWT, kula badhe ngawontenaken pawiwahan putri kula:",
  ajakan: "Kanthi andhaping manah, nyuwun sih karawuhan panjenengan sekaliyan, mbenjing ing:",
  pengundang: { salam: "Atur taklim kulo,", nama: "Kel. Bp. Nyono lan Ibu Narmi", alias: "(Hadi Wiyono)" },
  musik: "gamelan",
  aksen: "",
  foto: [],
};

/** Data contoh untuk halaman demo tema. Nama dan alamat fiktif. */
export const DEMO_KONTEN: Konten = {
  urutan: "wanita",
  wanita: {
    gelar: "",
    nama: "Laras Pramesti",
    panggilan: "Laras",
    aksara: "ꦭꦫꦱ꧀",
    orangTua: "Putri Bp. Hartono dan Ibu Sulastri",
    alamat: "Jl. Melati No. 12, Kartasura,\nSukoharjo",
  },
  pria: {
    gelar: "",
    nama: "Bima Adi Nugraha",
    panggilan: "Bima",
    aksara: "ꦧꦶꦩ",
    orangTua: "Putra Bp. Sugeng Riyadi dan Ibu Wahyuni",
    alamat: "Perum Griya Asri Blok C3,\nColomadu, Karanganyar",
  },
  acara: [
    { nama: "Akad Nikah", keterangan: "", tanggal: "2027-06-12", mulai: "08:00", selesai: "10:00", tempat: "Kediaman mempelai wanita, Kartasura" },
    { nama: "Resepsi", keterangan: "", tanggal: "2027-06-12", mulai: "11:00", selesai: "Selesai", tempat: "Pendopo Sasana Rasa, Kartasura" },
  ],
  lokasi: { nama: "Pendopo Sasana Rasa", alamat: "Kartasura, Sukoharjo", lat: -7.5546, lng: 110.7445, embed: "" },
  zona: "WIB",
  salamIslami: true,
  pembuka: "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
  ajakan: "Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir pada:",
  pengundang: { salam: "Kami yang berbahagia,", nama: "Kel. Bp. Hartono & Kel. Bp. Sugeng Riyadi", alias: "" },
  musik: "kotak-musik",
  aksen: "",
  foto: [
    { id: "contoh-1", w: 1200, h: 1500 },
    { id: "contoh-2", w: 1200, h: 800 },
    { id: "contoh-3", w: 1200, h: 1500 },
    { id: "contoh-4", w: 1200, h: 800 },
    { id: "contoh-5", w: 1200, h: 1500 },
    { id: "contoh-6", w: 1200, h: 800 },
  ],
};
