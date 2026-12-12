"use client";

import { useEffect, type RefObject } from "react";

type IOSOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

/** iOS meminta izin sensor gerak; panggil dari ketukan pengguna (misalnya tombol buka). */
export function requestTiltPermission() {
  const D = (typeof window !== "undefined" ? window.DeviceOrientationEvent : undefined) as IOSOrientation | undefined;
  if (D?.requestPermission) D.requestPermission().catch(() => {});
}

/**
 * Tulis --tx dan --ty (-1..1) ke elemen dari kemiringan HP, atau dari posisi jari/kursor
 * kalau sensor tidak tersedia. Diperhalus dengan requestAnimationFrame.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    let base: { b: number; g: number } | null = null;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));

    const loop = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      el.style.setProperty("--tx", cx.toFixed(3));
      el.style.setProperty("--ty", cy.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      base ??= { b: e.beta, g: e.gamma };
      tx = clamp((e.gamma - base.g) / 22);
      ty = clamp((e.beta - base.b) / 22);
      kick();
    };
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    window.addEventListener("deviceorientation", onOrient);
    el.addEventListener("pointermove", onPointer);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("deviceorientation", onOrient);
      el.removeEventListener("pointermove", onPointer);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [ref, enabled]);
}
