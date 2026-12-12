"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { buatUndangan, type AdminState } from "@/app/admin/actions";
import k from "@/components/kelola/kelola.module.css";
import { cleanSlugClient } from "./slug";
import s from "./admin.module.css";

/** Form buat undangan baru. Sesudah berhasil, kata sandi klien ditampilkan sekali. */
export function BuatForm({ children, base }: { children: React.ReactNode; base: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(buatUndangan, { status: "idle" });
  // Panggilan mengikuti kata pertama nama lengkap sampai pemilik mengubahnya sendiri.
  const [wanita, setWanita] = useState("");
  const [pria, setPria] = useState("");
  const [wpSendiri, setWpSendiri] = useState<string | null>(null);
  const [ppSendiri, setPpSendiri] = useState<string | null>(null);
  const wp = wpSendiri ?? (wanita.trim().split(/\s+/)[0] ?? "");
  const pp = ppSendiri ?? (pria.trim().split(/\s+/)[0] ?? "");
  const [slug, setSlug] = useState("");
  const [slugDiubah, setSlugDiubah] = useState(false);
  const saran = cleanSlugClient(`${wp}-${pp}`);

  if (state.status === "ok" && state.password) {
    return (
      <div className={s.sukses} role="status">
        <p className={k.ok}>Undangan dibuat.</p>
        <p>
          Alamat undangan: <b>{`${base}/${state.slug}`}</b>
        </p>
        <p>
          Akses klien di <b>{`${base}/kelola/masuk`}</b> dengan alamat <b>{state.slug}</b> dan kata sandi{" "}
          <b className={k.code}>{state.password}</b>
        </p>
        <p className={`${k.small} ${k.muted}`}>Catat kata sandi ini sekarang. Setelah halaman ditutup, sandi hanya bisa diganti baru.</p>
        <div className={s.tombolBaris}>
          <Link href={`/admin/undangan/${state.id}`} className={k.btn}>
            Atur undangan ini
          </Link>
          <Link href={`/kelola/${state.slug}/isi`} className={k.btnGhost}>
            Lengkapi isi undangan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className={k.editor}>
      <fieldset className={k.sec}>
        <legend className={k.secTitle}>Klien</legend>
        <div className={k.row2}>
          <label className={k.label}>
            Nama klien
            <input name="clientName" required className={k.input} placeholder="Yang menyewa, misalnya keluarga mempelai" />
          </label>
          <label className={k.label}>
            Nomor WhatsApp klien
            <input name="clientPhone" inputMode="tel" className={k.input} placeholder="08…" />
          </label>
        </div>
      </fieldset>

      <fieldset className={k.sec}>
        <legend className={k.secTitle}>Mempelai</legend>
        <div className={k.row2}>
          <label className={k.label}>
            Nama lengkap mempelai wanita
            <input name="wanita" required className={k.input} value={wanita} onChange={(e) => setWanita(e.target.value)} />
          </label>
          <label className={k.label}>
            Panggilan
            <input name="wanitaPanggilan" value={wp} onChange={(e) => setWpSendiri(e.target.value)} className={k.input} />
          </label>
          <label className={k.label}>
            Nama lengkap mempelai pria
            <input name="pria" required className={k.input} value={pria} onChange={(e) => setPria(e.target.value)} />
          </label>
          <label className={k.label}>
            Panggilan
            <input name="priaPanggilan" value={pp} onChange={(e) => setPpSendiri(e.target.value)} className={k.input} />
          </label>
        </div>
        <div className={k.row2}>
          <label className={k.label}>
            Tanggal acara
            <input type="date" name="tanggal" className={k.input} />
          </label>
          <label className={k.label}>
            Alamat undangan
            <span className={s.slugInput}>
              <span className={k.muted}>{base.replace(/^https?:\/\//, "")}/</span>
              <input
                name="slug"
                value={slugDiubah ? slug : saran}
                onChange={(e) => {
                  setSlugDiubah(true);
                  setSlug(cleanSlugClient(e.target.value, true));
                }}
                className={k.input}
                required
                minLength={3}
              />
            </span>
          </label>
        </div>
      </fieldset>

      <fieldset className={k.sec}>
        <legend className={k.secTitle}>Tema</legend>
        {children}
      </fieldset>

      <fieldset className={k.sec}>
        <legend className={k.secTitle}>Sewa</legend>
        <div className={k.row3}>
          <label className={k.label}>
            Harga (Rp)
            <input name="price" inputMode="numeric" className={k.input} placeholder="150000" />
          </label>
          <label className={k.label}>
            Tayang sampai
            <input type="date" name="activeUntil" className={k.input} />
          </label>
          <label className={k.label}>
            Status
            <select name="status" defaultValue="draf" className={k.input}>
              <option value="draf">Draf (belum bisa dibuka tamu)</option>
              <option value="aktif">Aktif</option>
            </select>
          </label>
        </div>
        <label className={k.check2}>
          <input type="checkbox" name="paid" /> Sudah lunas
        </label>
        <label className={k.label}>
          Catatan
          <textarea name="notes" rows={2} className={k.input} placeholder="Paket, permintaan khusus, dsb." />
        </label>
      </fieldset>

      <div className={k.stickySave}>
        {state.status === "error" && (
          <p className={k.err} role="alert">
            {state.message}
          </p>
        )}
        <button className={k.btn} disabled={pending}>
          {pending ? "Membuat…" : "Buat undangan"}
        </button>
      </div>
    </form>
  );
}
