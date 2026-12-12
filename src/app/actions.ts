"use server";

import { refresh } from "next/cache";
import { getGuestBySlug, markOpened, recordResponse, type Attendance } from "@/lib/guests";
import { getInvitationCached, isPublic, todayJakarta } from "@/lib/invitations";
import { addWish } from "@/lib/wishes";

export async function tandaiDibuka(inv: string, slug: string) {
  if (typeof inv !== "string" || typeof slug !== "string" || slug.length > 80 || inv.length > 40) return;
  const invitation = await getInvitationCached(inv);
  if (!invitation) return;
  await markOpened(invitation.id, slug);
}

export type PangestuState = {
  status: "idle" | "ok" | "error";
  message?: string;
  attendance?: Attendance;
  /** false untuk halaman contoh: tidak ada yang disimpan. */
  saved?: boolean;
};

const PESAN = {
  jv: {
    nama: "Tulis nama panjenengan dulu.",
    pilih: "Pilih salah satu: hadir atau berhalangan.",
    hadir: "Matur nuwun. Kami tunggu rawuh panjenengan.",
    tidak: "Matur nuwun atas doanya. Pangestu panjenengan sampun kami tampi.",
    tutup: "Undangan ini belum aktif, jadi ucapan belum bisa dikirim.",
  },
  id: {
    nama: "Tulis nama Anda dulu.",
    pilih: "Pilih salah satu: hadir atau tidak bisa hadir.",
    hadir: "Terima kasih. Sampai jumpa di hari bahagia kami.",
    tidak: "Terima kasih atas doa dan ucapannya.",
    tutup: "Undangan ini belum aktif, jadi ucapan belum bisa dikirim.",
  },
};

export async function kirimPangestu(_prev: PangestuState, form: FormData): Promise<PangestuState> {
  const p = PESAN[form.get("lang") === "jv" ? "jv" : "id"];
  // Isian jebakan untuk bot; manusia tidak melihat kolom ini.
  if (String(form.get("website") ?? "")) return { status: "ok", message: p.tidak, saved: false };

  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, 60);
  const attendanceRaw = String(form.get("attendance") ?? "");
  const message = String(form.get("message") ?? "").trim().slice(0, 500);
  const inv = String(form.get("inv") ?? "").slice(0, 40);
  const slug = String(form.get("slug") ?? "").slice(0, 80);
  const paxRaw = Number(form.get("pax") ?? 1);

  if (!name) return { status: "error", message: p.nama };
  if (attendanceRaw !== "hadir" && attendanceRaw !== "tidak") return { status: "error", message: p.pilih };
  const attendance = attendanceRaw as Attendance;
  const pax = attendance === "hadir" ? Math.min(Math.max(Math.round(paxRaw) || 1, 1), 10) : null;
  const reply = attendance === "hadir" ? p.hadir : p.tidak;

  // Halaman contoh tema: tampilkan efeknya tanpa menyimpan.
  if (inv === "demo") return { status: "ok", attendance, message: reply, saved: false };

  const invitation = await getInvitationCached(inv);
  if (!invitation || !isPublic(invitation, todayJakarta(Date.now()))) return { status: "error", message: p.tutup };

  const guest = slug ? await getGuestBySlug(invitation.id, slug) : null;
  if (guest) await recordResponse(guest.id, attendance, pax);
  await addWish(invitation.id, { guestId: guest?.id ?? null, name, attendance, pax, message: message || null });

  refresh();
  return { status: "ok", attendance, message: reply, saved: true };
}
