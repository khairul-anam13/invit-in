import { Suspense } from "react";
import { BuatForm } from "@/components/admin/BuatForm";
import { TemaPilih } from "@/components/admin/TemaPilih";
import { baseUrl, requireOwner } from "@/lib/admin";
import s from "@/components/kelola/kelola.module.css";

export default function BuatPage() {
  return (
    <main className={s.main}>
      <h1 className={s.h1}>Buat undangan</h1>
      <p className={s.muted}>
        Isi data dasar dulu. Detail acara, lokasi, dan teks bisa dilengkapi sesudahnya oleh Anda atau oleh klien.
      </p>
      <Suspense fallback={<p className={s.muted}>Memuat…</p>}>
        <Form />
      </Suspense>
    </main>
  );
}

async function Form() {
  await requireOwner();
  return (
    <BuatForm base={await baseUrl()}>
      <TemaPilih name="theme" />
    </BuatForm>
  );
}
