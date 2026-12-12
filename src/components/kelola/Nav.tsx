"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { keluar } from "@/app/kelola/actions";
import s from "./kelola.module.css";

export function Nav({ inv, judul, owner }: { inv: string; judul: string; owner: boolean }) {
  const path = usePathname();
  const links = [
    { href: `/kelola/${inv}`, label: "Tamu" },
    { href: `/kelola/${inv}/isi`, label: "Isi undangan" },
    { href: `/kelola/${inv}/pesan`, label: "Pesan WhatsApp" },
    { href: `/kelola/${inv}/ucapan`, label: "Ucapan" },
  ];
  return (
    <header className={s.top}>
      <div className={s.topInner}>
        <p className={s.brand}>
          {owner && (
            <Link href="/admin" className={s.back} aria-label="Kembali ke semua undangan">
              ←
            </Link>
          )}
          {judul} <small>kelola undangan</small>
        </p>
        <nav className={s.nav} aria-label="Menu kelola">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <a href={`/${inv}`} target="_blank" rel="noopener">
            Lihat undangan
          </a>
          <form action={keluar}>
            <button type="submit">Keluar</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
