"use client";

import { useEffect, useState } from "react";
import type { Musik } from "@/lib/konten";
import { buzz, markOpened, playMusic, setMusik } from "./store";

export type GatePhase = "tutup" | "bukak" | "ilang";

/**
 * Sampul undangan: kunci gulir sampai tamu membuka, lalu nyalakan musik dari ketukan yang sama
 * (syarat iOS), dan lepas sampul setelah animasinya selesai.
 */
export function useGate({ musik, durasi, onOpen }: { musik: Musik; durasi: number; onOpen?: () => void }) {
  const [phase, setPhase] = useState<GatePhase>("tutup");

  useEffect(() => {
    if (phase === "ilang") return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [phase]);

  function open() {
    if (phase !== "tutup") return;
    buzz([12, 60, 20]);
    if (musik !== "tanpa") {
      setMusik(musik);
      playMusic();
    }
    markOpened();
    window.scrollTo(0, 0);
    onOpen?.();
    setPhase("bukak");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => setPhase("ilang"), reduced ? 300 : durasi);
  }

  return { phase, open };
}
