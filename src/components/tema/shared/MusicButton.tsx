"use client";

import { useSyncExternalStore } from "react";
import { buzz, store, toggleMusic } from "./store";

/** Tombol musik melayang. Tiga batang <i> di dalam .eq bisa dianimasikan oleh tema. */
export function MusicButton({ className, eqClassName, on = "Musik", off = "Bisu" }: {
  className: string;
  eqClassName?: string;
  on?: string;
  off?: string;
}) {
  const { opened, playing } = useSyncExternalStore(store.subscribe, store.get, store.server);
  if (!opened) return null;
  return (
    <button
      type="button"
      className={className}
      data-playing={playing || undefined}
      aria-pressed={playing}
      aria-label={playing ? "Matikan musik" : "Nyalakan musik"}
      onClick={() => {
        buzz(8);
        toggleMusic();
      }}
    >
      <span className={eqClassName} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{playing ? on : off}</span>
    </button>
  );
}
