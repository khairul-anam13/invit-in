"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { keluar } from "@/app/kelola/actions";
import s from "@/components/kelola/kelola.module.css";

const LINKS = [
  { href: "/admin", label: "Undangan" },
  { href: "/admin/baru", label: "Buat undangan" },
  { href: "/", label: "Katalog tema" },
];

export function AdminNav({ brand }: { brand: string }) {
  const path = usePathname();
  if (path === "/admin/masuk") return null;
  return (
    <header className={s.top}>
      <div className={s.topInner}>
        <p className={s.brand}>
          {brand} <small>panel pemilik</small>
        </p>
        <nav className={s.nav} aria-label="Menu admin">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <form action={keluar}>
            <button type="submit">Keluar</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
