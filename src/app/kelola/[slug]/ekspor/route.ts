import { baseUrl, canAccess, getSession } from "@/lib/admin";
import { listGuests } from "@/lib/guests";
import { getInvitationBySlug } from "@/lib/invitations";
import { guestUrl } from "@/lib/message";

function cell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(_req: Request, ctx: RouteContext<"/kelola/[slug]/ekspor">) {
  const { slug } = await ctx.params;
  const [session, inv] = await Promise.all([getSession(), getInvitationBySlug(decodeURIComponent(slug))]);
  if (!inv || !canAccess(session, inv)) return new Response("Silakan masuk dulu.", { status: 401 });
  const [guests, base] = await Promise.all([listGuests(inv.id), baseUrl()]);
  const head = ["Nama", "Nomor WA", "Kelompok", "Link", "Terkirim", "Dibuka", "Kehadiran", "Jumlah orang"];
  const rows = guests.map((g) => [
    g.name,
    g.phone ?? "",
    g.grp ?? "",
    guestUrl(base, inv.slug, g.slug),
    g.sentAt ?? "",
    g.openedAt ?? "",
    g.attendance === "hadir" ? "Hadir" : g.attendance === "tidak" ? "Tidak hadir" : "",
    g.pax ?? "",
  ]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tamu-${inv.slug}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
