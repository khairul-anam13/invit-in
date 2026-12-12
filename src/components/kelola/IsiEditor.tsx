"use client";

import { useActionState, useState } from "react";
import { simpanIsi, type FormState } from "@/app/kelola/actions";
import { keAksaraJawa } from "@/lib/aksara";
import { kontenKosong, parseMapInput, type Acara, type Konten, type Mempelai } from "@/lib/konten";
import s from "./kelola.module.css";

type Props = { inv: string; konten: Konten; aksenBawaan: string };

/** Editor isi undangan: mempelai, acara, lokasi, teks, musik. Dipakai pemilik dan klien. */
export function IsiEditor({ inv, konten, aksenBawaan }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(simpanIsi.bind(null, inv), { status: "idle" });
  const [acara, setAcara] = useState<(Acara & { key: number })[]>(konten.acara.map((a, i) => ({ ...a, key: i })));
  const [peta, setPeta] = useState({ lat: konten.lokasi.lat, lng: konten.lokasi.lng, embed: konten.lokasi.embed });
  const [tempel, setTempel] = useState("");
  const [pakaiAksen, setPakaiAksen] = useState(Boolean(konten.aksen));
  const terbaca = tempel ? parseMapInput(tempel) : null;

  return (
    <form action={action} className={s.editor}>
      <fieldset className={s.sec}>
        <legend className={s.secTitle}>Mempelai</legend>
        <label className={s.label}>
          Urutan nama
          <select name="urutan" defaultValue={konten.urutan} className={s.input}>
            <option value="wanita">Mempelai wanita lebih dulu</option>
            <option value="pria">Mempelai pria lebih dulu</option>
          </select>
        </label>
        <div className={s.row2}>
          <MempelaiFields prefix="wanita" judul="Mempelai wanita" m={konten.wanita} />
          <MempelaiFields prefix="pria" judul="Mempelai pria" m={konten.pria} />
        </div>
      </fieldset>

      <fieldset className={s.sec}>
        <legend className={s.secTitle}>Acara</legend>
        <p className={`${s.small} ${s.muted}`}>
          Acara pertama dipakai untuk hitung mundur dan weton. Jam selesai boleh diisi jam (14:00) atau kata
          &ldquo;Selesai&rdquo;.
        </p>
        {acara.map((a, i) => (
          <div key={a.key} className={s.acaraRow}>
            <div className={s.row2}>
              <label className={s.label}>
                Nama acara
                <input name="acara.nama" defaultValue={a.nama} className={s.input} required placeholder="Akad Nikah" />
              </label>
              <label className={s.label}>
                Keterangan
                <input name="acara.keterangan" defaultValue={a.keterangan} className={s.input} placeholder="boleh kosong" />
              </label>
            </div>
            <div className={s.row3}>
              <label className={s.label}>
                Tanggal
                <input type="date" name="acara.tanggal" defaultValue={a.tanggal} className={s.input} required />
              </label>
              <label className={s.label}>
                Mulai
                <input type="time" name="acara.mulai" defaultValue={a.mulai} className={s.input} required />
              </label>
              <label className={s.label}>
                Selesai
                <input name="acara.selesai" defaultValue={a.selesai} className={s.input} placeholder="Selesai" />
              </label>
            </div>
            <label className={s.label}>
              Tempat
              <input name="acara.tempat" defaultValue={a.tempat} className={s.input} />
            </label>
            {acara.length > 1 && (
              <button type="button" className={s.btnDanger} onClick={() => setAcara((xs) => xs.filter((_, j) => j !== i))}>
                Hapus acara ini
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className={s.btnGhost}
          onClick={() =>
            setAcara((xs) => [...xs, { ...kontenKosong().acara[1], tanggal: xs[0]?.tanggal ?? "", key: Date.now() }])
          }
        >
          Tambah acara
        </button>
      </fieldset>

      <fieldset className={s.sec}>
        <legend className={s.secTitle}>Lokasi</legend>
        <div className={s.row2}>
          <label className={s.label}>
            Nama tempat
            <input name="lokasi.nama" defaultValue={konten.lokasi.nama} className={s.input} placeholder="Gedung, rumah, atau masjid" />
          </label>
          <label className={s.label}>
            Alamat
            <input name="lokasi.alamat" defaultValue={konten.lokasi.alamat} className={s.input} />
          </label>
        </div>
        <label className={s.label}>
          Tempel link atau kode sematan Google Maps
          <textarea
            name="lokasi.tempel"
            rows={3}
            className={s.input}
            value={tempel}
            onChange={(e) => setTempel(e.target.value)}
            placeholder={'Buka Google Maps > Bagikan > Sematkan peta > Salin HTML, lalu tempel di sini. Bisa juga koordinat "-7.64, 110.98".'}
          />
        </label>
        <p className={`${s.small} ${terbaca && terbaca.lat == null ? s.err : s.muted}`}>
          {terbaca
            ? terbaca.lat != null
              ? `Titik terbaca: ${terbaca.lat.toFixed(6)}, ${terbaca.lng?.toFixed(6)}${terbaca.embed ? ", dengan peta sematan." : "."}`
              : "Titik belum terbaca. Pakai kode sematan dari menu Bagikan, atau tulis koordinat."
            : peta.lat != null
              ? `Titik sekarang: ${peta.lat.toFixed(6)}, ${peta.lng?.toFixed(6)}.`
              : "Belum ada titik peta. Peta akan dicari dari alamat."}
        </p>
        <input type="hidden" name="lokasi.lat" value={peta.lat ?? ""} />
        <input type="hidden" name="lokasi.lng" value={peta.lng ?? ""} />
        <input type="hidden" name="lokasi.embed" value={peta.embed} />
        {peta.lat != null && !tempel && (
          <button type="button" className={s.btnGhost} onClick={() => setPeta({ lat: null, lng: null, embed: "" })}>
            Hapus titik peta
          </button>
        )}
      </fieldset>

      <fieldset className={s.sec}>
        <legend className={s.secTitle}>Teks undangan</legend>
        <label className={s.check2}>
          <input type="checkbox" name="salamIslami" defaultChecked={konten.salamIslami} />
          Pakai salam pembuka dan penutup Islami
        </label>
        <label className={s.label}>
          Kalimat pembuka (sebelum nama mempelai)
          <textarea name="pembuka" rows={3} defaultValue={konten.pembuka} className={s.input} />
        </label>
        <label className={s.label}>
          Kalimat ajakan (sebelum daftar acara)
          <textarea name="ajakan" rows={3} defaultValue={konten.ajakan} className={s.input} />
        </label>
        <div className={s.row3}>
          <label className={s.label}>
            Salam penutup
            <input name="pengundang.salam" defaultValue={konten.pengundang.salam} className={s.input} />
          </label>
          <label className={s.label}>
            Yang mengundang
            <input name="pengundang.nama" defaultValue={konten.pengundang.nama} className={s.input} />
          </label>
          <label className={s.label}>
            Nama lain (opsional)
            <input name="pengundang.alias" defaultValue={konten.pengundang.alias} className={s.input} />
          </label>
        </div>
      </fieldset>

      <fieldset className={s.sec}>
        <legend className={s.secTitle}>Tampilan dan suara</legend>
        <div className={s.row3}>
          <label className={s.label}>
            Zona waktu
            <select name="zona" defaultValue={konten.zona} className={s.input}>
              <option value="WIB">WIB</option>
              <option value="WITA">WITA</option>
              <option value="WIT">WIT</option>
            </select>
          </label>
          <label className={s.label}>
            Musik
            <select name="musik" defaultValue={konten.musik} className={s.input}>
              <option value="gamelan">Gamelan slendro</option>
              <option value="kotak-musik">Kotak musik</option>
              <option value="tanpa">Tanpa musik</option>
            </select>
          </label>
          <div className={s.label}>
            Warna aksen
            <div className={s.inline}>
              <label className={s.check2}>
                <input type="checkbox" name="pakaiAksen" checked={pakaiAksen} onChange={(e) => setPakaiAksen(e.target.checked)} />
                Ganti
              </label>
              <input
                type="color"
                name="aksen"
                defaultValue={konten.aksen || aksenBawaan}
                disabled={!pakaiAksen}
                className={s.swatch}
                aria-label="Warna aksen"
              />
            </div>
          </div>
        </div>
      </fieldset>

      <div className={s.stickySave}>
        {state.status !== "idle" && (
          <p className={state.status === "ok" ? s.ok : s.err} role="status">
            {state.message}
          </p>
        )}
        <button className={s.btn} disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan isi undangan"}
        </button>
      </div>
    </form>
  );
}

function MempelaiFields({ prefix, judul, m }: { prefix: "wanita" | "pria"; judul: string; m: Mempelai }) {
  const [panggilan, setPanggilan] = useState(m.panggilan);
  const [aksara, setAksara] = useState(m.aksara);
  return (
    <div className={s.panelBody} style={{ padding: 0 }}>
      <p className={s.subTitle}>{judul}</p>
      <div className={s.row2}>
        <label className={s.label}>
          Nama lengkap
          <input name={`${prefix}.nama`} defaultValue={m.nama} className={s.input} required />
        </label>
        <label className={s.label}>
          Gelar di depan nama
          <input name={`${prefix}.gelar`} defaultValue={m.gelar} className={s.input} placeholder="opsional" />
        </label>
      </div>
      <div className={s.row2}>
        <label className={s.label}>
          Nama panggilan
          <input
            name={`${prefix}.panggilan`}
            value={panggilan}
            onChange={(e) => setPanggilan(e.target.value)}
            className={s.input}
            required
          />
        </label>
        <label className={s.label}>
          Aksara Jawa
          <span className={s.inline}>
            <input
              name={`${prefix}.aksara`}
              value={aksara}
              onChange={(e) => setAksara(e.target.value)}
              className={`${s.input} ${s.jawa}`}
              lang="jv-Java"
            />
            <button type="button" className={s.btnGhost} onClick={() => setAksara(keAksaraJawa(panggilan))}>
              Isi otomatis
            </button>
          </span>
        </label>
      </div>
      <label className={s.label}>
        Orang tua
        <input name={`${prefix}.orangTua`} defaultValue={m.orangTua} className={s.input} placeholder="Putri Bp. ... dan Ibu ..." />
      </label>
      <label className={s.label}>
        Alamat
        <textarea name={`${prefix}.alamat`} rows={2} defaultValue={m.alamat} className={s.input} />
      </label>
    </div>
  );
}
