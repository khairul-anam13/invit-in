"use client";

import Link from "next/link";
import { useActionState } from "react";
import { masukPemilik, type AdminState } from "@/app/admin/actions";
import s from "@/components/kelola/kelola.module.css";

export function OwnerLogin({ brand }: { brand: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(masukPemilik, { status: "idle" });
  return (
    <form action={action} className={s.loginCard}>
      <h1 className={s.h1}>{brand}: panel pemilik</h1>
      <label className={s.label}>
        Kata sandi pemilik
        <input type="password" name="password" required autoComplete="current-password" className={s.input} autoFocus />
      </label>
      {state.status === "error" && (
        <p className={s.err} role="alert">
          {state.message}
        </p>
      )}
      <button className={s.btn} disabled={pending}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
      <p className={`${s.small} ${s.muted}`}>
        Klien yang menyewa undangan masuk lewat <Link href="/kelola/masuk">halaman kelola</Link>.
      </p>
    </form>
  );
}
