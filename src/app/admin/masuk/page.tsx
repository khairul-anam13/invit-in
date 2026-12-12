import { OwnerLogin } from "@/components/admin/OwnerLogin";
import { BRAND } from "@/lib/brand";
import s from "@/components/kelola/kelola.module.css";

export default function MasukPemilik() {
  return (
    <main className={s.login}>
      <OwnerLogin brand={BRAND} />
    </main>
  );
}
