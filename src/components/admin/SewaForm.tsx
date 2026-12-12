"use client";

import { useActionState } from "react";
import { simpanSewa, type AdminState } from "@/app/admin/actions";
import type { Invitation } from "@/lib/invitations";
import k from "@/components/kelola/kelola.module.css";
import s from "./admin.module.css";

type Data = Pick<Invitation, "id" | "slug" | "status" | "clientName" | "clientPhone" | "price" | "paid" | "activeUntil" | "notes">;

export function SewaForm({ inv, base }: { inv: Data; base: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(simpanSewa.bind(null, inv.id), { status: "idle" });
  return (
    <form action={action} className={k.sec}>
      <h2 className={k.secTitle}>Sewa</h2>
      <div className={k.row2}>
        <label className={k.label}>
          Nama klien
          <input name="clientName" defaultValue={inv.clientName} required className={k.input} />
        </label>
        <label className={k.label}>
          Nomor WhatsApp klien
          <input name="clientPhone" defaultValue={inv.clientPhone ?? ""} inputMode="tel" className={k.input} />
        </label>
      </div>
      <label className={k.label}>
        Alamat undangan
        <span className={s.slugInput}>
          <span className={k.muted}>{base.replace(/^https?:\/\//, "")}/</span>
          <input name="slug" defaultValue={inv.slug} required minLength={3} className={k.input} />
        </span>
      </label>
      <p className={`${k.small} ${k.muted}`}>Mengganti alamat membuat link lama, termasuk link tamu yang sudah terkirim, tidak bisa dibuka.</p>
      <div className={k.row3}>
        <label className={k.label}>
          Status
          <select name="status" defaultValue={inv.status} className={k.input}>
            <option value="draf">Draf</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </label>
        <label className={k.label}>
          Tayang sampai
          <input type="date" name="activeUntil" defaultValue={inv.activeUntil ?? ""} className={k.input} />
        </label>
        <label className={k.label}>
          Harga (Rp)
          <input name="price" defaultValue={inv.price || ""} inputMode="numeric" className={k.input} />
        </label>
      </div>
      <label className={k.check2}>
        <input type="checkbox" name="paid" defaultChecked={inv.paid} /> Sudah lunas
      </label>
      <label className={k.label}>
        Catatan
        <textarea name="notes" rows={2} defaultValue={inv.notes} className={k.input} />
      </label>
      <div className={s.tombolBaris}>
        <button className={k.btn} disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan data sewa"}
        </button>
        {state.status !== "idle" && (
          <p className={state.status === "ok" ? k.ok : k.err} role="status">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
