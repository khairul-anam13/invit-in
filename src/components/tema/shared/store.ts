"use client";

import type { Musik } from "@/lib/konten";

/**
 * Keadaan kecil yang dibagi antar komponen: sampul sudah dibuka atau belum,
 * dan musik sedang berbunyi atau tidak.
 */
type State = { opened: boolean; playing: boolean };
type Engine = { start: () => void; stop: () => void };
export type MusikKind = Exclude<Musik, "tanpa">;

let state: State = { opened: false, playing: false };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export const store = {
  get: () => state,
  server: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function markOpened() {
  set({ opened: true });
}

let ctx: AudioContext | null = null;
let engine: Engine | null = null;
let kind: MusikKind = "gamelan";
let hiddenPause = false;

/** Pilih jenis musik sebelum playMusic. */
export function setMusik(next: MusikKind) {
  if (next === kind) return;
  engine?.stop();
  engine = null;
  kind = next;
}

/** Harus dipanggil langsung dari ketukan pengguna, supaya iOS mengizinkan suara. */
export function playMusic() {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    document.addEventListener("visibilitychange", () => {
      if (!engine) return;
      if (document.hidden && state.playing) {
        hiddenPause = true;
        engine.stop();
        set({ playing: false });
      } else if (!document.hidden && hiddenPause) {
        hiddenPause = false;
        ctx?.resume();
        engine.start();
        set({ playing: true });
      }
    });
  }
  ctx.resume();
  set({ playing: true });
  if (engine) {
    engine.start();
    return;
  }
  const audio = ctx;
  const want = kind;
  const muat: Record<MusikKind, () => Promise<Engine>> = {
    gamelan: () => import("./gamelan").then((m) => m.createGamelan(audio)),
    "kotak-musik": () => import("./kotakMusik").then((m) => m.createKotakMusik(audio)),
    koto: () => import("./koto").then((m) => m.createKoto(audio)),
    chip: () => import("./chip").then((m) => m.createChip(audio)),
  };
  muat[want]().then((e) => {
    if (kind !== want) return;
    engine = e;
    if (state.playing) engine.start();
  });
}

export function stopMusic() {
  hiddenPause = false;
  engine?.stop();
  set({ playing: false });
}

export function toggleMusic() {
  if (state.playing) stopMusic();
  else playMusic();
}

/** Getar pendek di HP Android. iPhone mengabaikannya. */
export function buzz(pattern: number | number[] = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* diabaikan */
    }
  }
}
