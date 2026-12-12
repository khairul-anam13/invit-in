"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { store, toggleMusic, buzz } from "../shared/store";
import s from "./undangan.module.css";

const ITEMS = [
  { id: "mempelai", label: "Mempelai", icon: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M12.5 14.5A6 6 0 0 1 22 20" },
  { id: "dinten", label: "Dinten", icon: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" },
  { id: "acara", label: "Acara", icon: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
  { id: "pangestu", label: "Ucapan", icon: "M4 5h16v11H9l-5 4V5Z" },
];

/** Menu melayang di bawah layar. Muncul setelah regol dibuka. */
export function Dock({ musik }: { musik: boolean }) {
  const { opened, playing } = useSyncExternalStore(store.subscribe, store.get, store.server);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    if (!opened || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ITEMS.forEach((it) => {
      const el = document.getElementById(it.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [opened]);

  return (
    <nav className={s.dock} data-show={opened || undefined} aria-label="Menu undangan">
      {ITEMS.map((it) => (
        <a key={it.id} href={`#${it.id}`} className={s.dockItem} aria-current={active === it.id ? "location" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={it.icon} />
          </svg>
          <span>{it.label}</span>
        </a>
      ))}
      {musik && (
        <button
          type="button"
          className={s.dockItem}
          data-music={playing || undefined}
          onClick={() => {
            buzz(8);
            toggleMusic();
          }}
          aria-pressed={playing}
        >
          <span className={s.eq} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>{playing ? "Gendhing" : "Bisu"}</span>
        </button>
      )}
    </nav>
  );
}
