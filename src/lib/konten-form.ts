import { keAksaraJawa } from "./aksara";
import { parseMapInput, type Acara, type Konten, type Mempelai, type Musik, type Zona } from "./konten";

const str = (form: FormData, key: string, max = 300) => String(form.get(key) ?? "").trim().slice(0, max);

function mempelai(form: FormData, key: "wanita" | "pria"): Mempelai {
  const panggilan = str(form, `${key}.panggilan`, 40);
  const aksara = str(form, `${key}.aksara`, 40);
  return {
    gelar: str(form, `${key}.gelar`, 20),
    nama: str(form, `${key}.nama`, 80),
    panggilan,
    aksara: aksara || (panggilan ? keAksaraJawa(panggilan) : ""),
    orangTua: str(form, `${key}.orangTua`, 200),
    alamat: str(form, `${key}.alamat`, 200).replace(/\r\n/g, "\n"),
  };
}

const num = (v: string) => (v === "" || Number.isNaN(Number(v)) ? null : Number(v));

/** Baca isian form editor menjadi Konten. Kolom yang tidak ada di form diambil dari versi lama. */
export function kontenDariForm(form: FormData, lama: Konten): { ok: true; konten: Konten } | { ok: false; error: string } {
  const wanita = mempelai(form, "wanita");
  const pria = mempelai(form, "pria");
  if (!wanita.nama || !pria.nama) return { ok: false, error: "Nama lengkap kedua mempelai wajib diisi." };
  if (!wanita.panggilan || !pria.panggilan) return { ok: false, error: "Nama panggilan kedua mempelai wajib diisi." };

  const col = (k: string) => form.getAll(`acara.${k}`).map((v) => String(v).trim());
  const nama = col("nama");
  const acara: Acara[] = nama
    .map((n, i) => ({
      nama: n.slice(0, 60),
      keterangan: (col("keterangan")[i] ?? "").slice(0, 60),
      tanggal: col("tanggal")[i] ?? "",
      mulai: col("mulai")[i] ?? "",
      selesai: (col("selesai")[i] ?? "").slice(0, 20),
      tempat: (col("tempat")[i] ?? "").slice(0, 200),
    }))
    .filter((a) => a.nama || a.tanggal);
  if (acara.length === 0) return { ok: false, error: "Tambahkan minimal satu acara." };
  const bad = acara.find((a) => !/^\d{4}-\d{2}-\d{2}$/.test(a.tanggal) || !/^\d{2}:\d{2}$/.test(a.mulai));
  if (bad) return { ok: false, error: `Tanggal dan jam mulai acara "${bad.nama || "tanpa nama"}" belum lengkap.` };

  const tempel = parseMapInput(str(form, "lokasi.tempel", 2000));
  const lat = tempel.lat ?? num(str(form, "lokasi.lat", 30));
  const lng = tempel.lng ?? num(str(form, "lokasi.lng", 30));
  const embed = tempel.embed ?? (tempel.lat != null ? "" : str(form, "lokasi.embed", 1000));
  if (embed && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/.test(embed)) {
    return { ok: false, error: "Link embed peta harus dari Google Maps (Bagikan > Sematkan peta)." };
  }

  const zona = (["WIB", "WITA", "WIT"] as Zona[]).find((z) => z === form.get("zona")) ?? lama.zona;
  const musik = (["gamelan", "kotak-musik", "tanpa"] as Musik[]).find((m) => m === form.get("musik")) ?? lama.musik;
  const aksen = str(form, "aksen", 7);

  return {
    ok: true,
    konten: {
      urutan: form.get("urutan") === "pria" ? "pria" : "wanita",
      wanita,
      pria,
      acara,
      lokasi: { nama: str(form, "lokasi.nama", 120), alamat: str(form, "lokasi.alamat", 200), lat, lng, embed },
      zona,
      salamIslami: form.get("salamIslami") === "on",
      pembuka: str(form, "pembuka", 600),
      ajakan: str(form, "ajakan", 600),
      pengundang: {
        salam: str(form, "pengundang.salam", 80),
        nama: str(form, "pengundang.nama", 160),
        alias: str(form, "pengundang.alias", 80),
      },
      musik,
      aksen: /^#[0-9a-f]{6}$/i.test(aksen) && form.get("pakaiAksen") === "on" ? aksen : "",
    },
  };
}
