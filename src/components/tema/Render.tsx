import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { TemaProps } from "./shared/types";

/*
 * Setiap tema dimuat terpisah, jadi tamu hanya mengunduh CSS dan JS tema yang dipakai undangannya.
 */
const THEMES: Record<string, ComponentType<TemaProps>> = {
  "janur-lurik": dynamic(() => import("./janur/Invitation").then((m) => m.Invitation)),
  kelir: dynamic(() => import("./kelir/Kelir").then((m) => m.Kelir)),
  diorama: dynamic(() => import("./diorama/Diorama").then((m) => m.Diorama)),
  karcis: dynamic(() => import("./karcis/Karcis").then((m) => m.Karcis)),
  surat: dynamic(() => import("./surat/Surat").then((m) => m.Surat)),
  mizuhiki: dynamic(() => import("./mizuhiki/Mizuhiki").then((m) => m.Mizuhiki)),
  kameo: dynamic(() => import("./kameo/Kameo").then((m) => m.Kameo)),
  boncengan: dynamic(() => import("./boncengan/Boncengan").then((m) => m.Boncengan)),
  piksel: dynamic(() => import("./piksel/Piksel").then((m) => m.Piksel)),
  klise: dynamic(() => import("./klise/Klise").then((m) => m.Klise)),
};

export function Tema({ id, ...props }: TemaProps & { id: string }) {
  const C = THEMES[id] ?? THEMES["janur-lurik"];
  return <C {...props} />;
}
