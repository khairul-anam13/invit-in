"use client";

import { useEffect } from "react";
import { tandaiDibuka } from "@/app/actions";

/** Catat bahwa tamu membuka undangan. Pratinjau link WhatsApp tidak menjalankan JS, jadi tidak ikut tercatat. */
export function OpenedBeacon({ inv, slug }: { inv: string; slug: string }) {
  useEffect(() => {
    const key = `dibuka:${inv}:${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    tandaiDibuka(inv, slug).catch(() => sessionStorage.removeItem(key));
  }, [inv, slug]);
  return null;
}
