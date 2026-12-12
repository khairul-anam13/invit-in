import { OpenedBeacon } from "./OpenedBeacon";
import type { TamuInfo } from "./types";

/** Catat "dibuka" hanya untuk tamu yang punya link pribadi di undangan sungguhan. */
export async function Beacon({ guest, inv, invId }: { guest: Promise<TamuInfo | null>; inv: string; invId: number | null }) {
  if (!invId) return null;
  const g = await guest;
  return g?.slug ? <OpenedBeacon inv={inv} slug={g.slug} /> : null;
}
