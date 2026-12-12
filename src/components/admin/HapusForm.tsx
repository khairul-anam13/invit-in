"use client";

import { useActionState } from "react";
import { hapusUndangan, type AdminState } from "@/app/admin/actions";
import k from "@/components/kelola/kelola.module.css";
import s from "./admin.module.css";

export function HapusForm({ id, slug }: { id: number; slug: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(hapusUndangan.bind(null, id), { status: "idle" });
  return (
    <details className={k.panel}>
      <summary>Hapus undangan</summary>
      <form action={action} className={k.panelBody}>
        <p>
          Undangan, daftar tamu, dan semua ucapan akan dihapus permanen. Link yang sudah dibagikan tidak bisa dibuka lagi.
          Kalau hanya ingin menutup sementara, ubah status menjadi Nonaktif.
        </p>
        <label className={k.label}>
          <span>
            Ketik <span className={k.code}>{slug}</span> untuk memastikan
          </span>
          <input name="konfirmasi" className={k.input} autoComplete="off" required />
        </label>
        {state.status === "error" && (
          <p className={k.err} role="alert">
            {state.message}
          </p>
        )}
        <div className={s.tombolBaris}>
          <button className={k.btnDanger} disabled={pending}>
            {pending ? "Menghapus…" : "Hapus permanen"}
          </button>
        </div>
      </form>
    </details>
  );
}
