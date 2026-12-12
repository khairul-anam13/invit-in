"use client";

import { useTransition } from "react";
import type { Wish } from "@/lib/wishes";
import { aturUcapan, hapusUcapan } from "@/app/kelola/actions";
import s from "./kelola.module.css";

const fmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function WishModeration({ inv, wishes }: { inv: string; wishes: Wish[] }) {
  const [pending, startTransition] = useTransition();
  if (wishes.length === 0) return <p className={s.empty}>Belum ada ucapan atau konfirmasi dari tamu.</p>;
  return (
    <ul className={s.list} style={{ marginTop: "1rem" }} aria-busy={pending}>
      {wishes.map((w) => (
        <li key={w.id} className={s.wishItem} data-hidden={w.hidden || undefined}>
          <p className={s.itemName}>{w.name}</p>
          <div className={s.badges}>
            {w.attendance === "hadir" && <span className={s.badge} data-tone="yes">Hadir {w.pax ?? 1} orang</span>}
            {w.attendance === "tidak" && <span className={s.badge} data-tone="no">Berhalangan</span>}
            {w.hidden && <span className={s.badge}>Disembunyikan</span>}
            <span className={s.meta}>{fmt.format(new Date(w.createdAt))}</span>
          </div>
          {w.message && <p style={{ marginTop: "0.35rem", whiteSpace: "pre-line" }}>{w.message}</p>}
          <div className={s.actions} style={{ gridColumn: "auto" }}>
            {w.message && (
              <button
                type="button"
                className={s.btnGhost}
                onClick={() => startTransition(() => aturUcapan(inv, w.id, !w.hidden))}
              >
                {w.hidden ? "Tampilkan" : "Sembunyikan"}
              </button>
            )}
            <button
              type="button"
              className={s.btnDanger}
              onClick={() => {
                if (window.confirm(`Hapus ucapan dari ${w.name}?`)) startTransition(() => hapusUcapan(inv, w.id));
              }}
            >
              Hapus
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
