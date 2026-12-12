"use client";

import { use } from "react";
import type { TamuInfo } from "./types";

/** Nama tamu dari link pribadi atau ?to=. Tanpa nama: sapaan umum. */
export function NamaTamu({ guest, className }: { guest: Promise<TamuInfo | null>; className?: string }) {
  const g = use(guest);
  return <p className={className}>{g?.name || "Bapak/Ibu/Saudara/i"}</p>;
}
