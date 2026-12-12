"use client";

import { useActionState } from "react";
import { masukKlien, type FormState } from "@/app/kelola/actions";
import s from "./kelola.module.css";

/** Masuk untuk klien: alamat undangan (atau slug-nya) dan kata sandi dari pemilik layanan. */
export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(masukKlien, { status: "idle" });
  return (
    <form action={action} className={s.loginCard}>
      <h1 className={s.h1}>Kelola undangan</h1>
      <label className={s.label}>
        Alamat undangan
        <input name="undangan" required autoComplete="username" className={s.input} placeholder="contoh: sri-agus" autoFocus />
      </label>
      <label className={s.label}>
        Kata sandi
        <input type="password" name="password" required autoComplete="current-password" className={s.input} />
      </label>
      {state.status === "error" && (
        <p className={s.err} role="alert">
          {state.message}
        </p>
      )}
      <button className={s.btn} disabled={pending}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
