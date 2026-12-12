import { LoginForm } from "@/components/kelola/LoginForm";
import s from "@/components/kelola/kelola.module.css";

export default function MasukPage() {
  return (
    <main className={s.login}>
      <LoginForm />
    </main>
  );
}
