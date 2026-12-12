"use client";

import { useActionState, useState } from "react";
import { simpanTemplate, type FormState } from "@/app/kelola/actions";
import { DEFAULT_TEMPLATE, renderMessage } from "@/lib/message";
import s from "./kelola.module.css";

type Sample = { link: string; pasangan: string; tanggal: string };

export function TemplateEditor({ inv, initial, sample }: { inv: string; initial: string; sample: Sample }) {
  const [text, setText] = useState(initial);
  const [state, action, pending] = useActionState<FormState, FormData>(simpanTemplate.bind(null, inv), { status: "idle" });
  return (
    <form action={action} className={s.panelBody} style={{ padding: 0, marginTop: "1rem" }}>
      <label className={s.label}>
        Isi pesan
        <textarea
          name="template"
          rows={16}
          className={s.input}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <p className={`${s.small} ${s.muted}`}>
        Penanda yang diganti otomatis: <span className={s.code}>{"{nama}"}</span> nama tamu,{" "}
        <span className={s.code}>{"{link}"}</span> link undangan pribadi,{" "}
        <span className={s.code}>{"{kelompok}"}</span> kelompok tamu,{" "}
        <span className={s.code}>{"{pasangan}"}</span> nama panggilan mempelai,{" "}
        <span className={s.code}>{"{tanggal}"}</span> hari dan tanggal acara. Tulis <span className={s.code}>*teks*</span>{" "}
        untuk huruf tebal di WhatsApp.
      </p>
      {state.status !== "idle" && (
        <p className={state.status === "ok" ? s.ok : s.err} role="status">{state.message}</p>
      )}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <button className={s.btn} disabled={pending}>{pending ? "Menyimpan…" : "Simpan template"}</button>
        <button type="button" className={s.btnGhost} onClick={() => setText(DEFAULT_TEMPLATE)}>
          Kembalikan ke bawaan
        </button>
      </div>
      <p className={s.label} style={{ marginTop: "0.75rem" }}>Pratinjau untuk Bp. Darmo lan Ibu</p>
      <div className={s.preview}>
        {renderMessage(text, { nama: "Bp. Darmo lan Ibu", kelompok: "Tetangga", ...sample })}
      </div>
    </form>
  );
}
