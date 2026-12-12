"use client";

import { useRef } from "react";
import { useTilt } from "./tilt";

/** Akar halaman yang menulis --tx dan --ty dari kemiringan HP untuk semua lapisan di dalamnya. */
export function Miring({ className, style, children }: { className: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useTilt(ref);
  return (
    <main ref={ref} className={className} style={style}>
      {children}
    </main>
  );
}
