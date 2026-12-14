"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { SESSION_COOKIE } from "@/lib/auth";
import { setSession } from "@/lib/session";
import { baseUrl, canAccess, getSession } from "@/lib/admin";
import {
  addGuests,
  deleteGuests,
  getGuest,
  markSent,
  unmarkSent,
  updateGuest,
  type NewGuest,
} from "@/lib/guests";
import {
  checkClientPassword,
  cleanSlug,
  getInvitationBySlug,
  updateInvitationContent,
  updateTemplate,
  type Invitation,
} from "@/lib/invitations";
import { formatTanggal, namaHari, judulPasangan, tanggalUtama } from "@/lib/konten";
import { hapusFotoDb, simpanFoto } from "@/lib/foto";
import { kontenDariForm } from "@/lib/konten-form";
import { guestUrl, renderMessage } from "@/lib/message";
import { sendViaFonnte } from "@/lib/fonnte";
import { deleteWish, setWishHidden } from "@/lib/wishes";

export type FormState = { status: "idle" | "ok" | "error"; message?: string };

/** Sesi wajib ada dan berhak atas undangan ini. Dipanggil di awal setiap aksi. */
async function guard(slug: string): Promise<Invitation> {
  const session = await getSession();
  const inv = typeof slug === "string" ? await getInvitationBySlug(slug) : null;
  if (!session || !inv || !canAccess(session, inv)) throw new Error("Sesi habis. Silakan masuk lagi.");
  return inv;
}

/* ---------- Sesi klien ---------- */

export async function masukKlien(_prev: FormState, form: FormData): Promise<FormState> {
  if (!process.env.SESSION_SECRET && !process.env.ADMIN_PASSWORD) {
    return { status: "error", message: "SESSION_SECRET belum diatur di server." };
  }
  const slug = cleanSlug(String(form.get("undangan") ?? "").replace(/^.*\//, ""));
  const password = String(form.get("password") ?? "");
  const inv = slug && password ? await checkClientPassword(slug, password) : null;
  if (!inv) return { status: "error", message: "Alamat undangan atau kata sandi tidak cocok." };
  await setSession({ role: "client", invitationId: inv.id });
  redirect(`/kelola/${inv.slug}`);
}

export async function keluar() {
  const session = await getSession();
  (await cookies()).delete(SESSION_COOKIE);
  redirect(session?.role === "owner" ? "/admin/masuk" : "/kelola/masuk");
}

/* ---------- Tamu ---------- */

export async function tambahTamu(inv: string, _prev: FormState, form: FormData): Promise<FormState> {
  const { id } = await guard(inv);
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { status: "error", message: "Nama tamu wajib diisi." };
  await addGuests(id, [{ name, phone: String(form.get("phone") ?? ""), grp: String(form.get("grp") ?? "") }]);
  refresh();
  return { status: "ok", message: `${name} ditambahkan.` };
}

const PHONE_LIKE = /^\+?[\d\s().-]{8,}$/;

/** Satu baris satu tamu: "Nama, nomor, kelompok". Tempelan dari Excel (dipisah tab) juga bisa. */
function parseLines(text: string): NewGuest[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\t|;|,/).map((p) => p.trim()).filter(Boolean);
      const phoneIdx = parts.findIndex((p, i) => i > 0 && PHONE_LIKE.test(p));
      const phone = phoneIdx >= 0 ? parts[phoneIdx] : null;
      const rest = parts.filter((_, i) => i !== 0 && i !== phoneIdx);
      return { name: parts[0] ?? "", phone, grp: rest.join(", ") || null };
    });
}

export async function imporTamu(inv: string, _prev: FormState, form: FormData): Promise<FormState> {
  const { id } = await guard(inv);
  const items = parseLines(String(form.get("lines") ?? ""));
  if (items.length === 0) return { status: "error", message: "Tidak ada baris yang bisa dibaca." };
  const groupAll = String(form.get("grp") ?? "").trim();
  const count = await addGuests(id, items.map((g) => ({ ...g, grp: g.grp || groupAll || null })));
  refresh();
  return { status: "ok", message: `${count} tamu ditambahkan.` };
}

export async function ubahTamu(inv: string, guestId: number, data: NewGuest): Promise<FormState> {
  const { id } = await guard(inv);
  if (!data.name.trim()) return { status: "error", message: "Nama tamu wajib diisi." };
  await updateGuest(id, guestId, data);
  refresh();
  return { status: "ok" };
}

export async function hapusTamu(inv: string, ids: number[]) {
  const { id } = await guard(inv);
  await deleteGuests(id, ids.filter(Number.isInteger));
  refresh();
}

export async function tandaiTerkirim(inv: string, guestId: number) {
  const { id } = await guard(inv);
  await markSent(id, guestId, "manual");
  refresh();
}

export async function batalTerkirim(inv: string, guestId: number) {
  const { id } = await guard(inv);
  await unmarkSent(id, guestId);
  refresh();
}

export async function kirimOtomatis(inv: string, guestId: number): Promise<{ ok: boolean; error?: string }> {
  const invitation = await guard(inv);
  const guest = await getGuest(invitation.id, guestId);
  if (!guest) return { ok: false, error: "Tamu tidak ditemukan." };
  if (!guest.phone) return { ok: false, error: "Nomor WhatsApp kosong." };
  const iso = tanggalUtama(invitation.content);
  const text = renderMessage(invitation.waTemplate, {
    nama: guest.name,
    link: guestUrl(await baseUrl(), invitation.slug, guest.slug),
    kelompok: guest.grp,
    pasangan: judulPasangan(invitation.content),
    tanggal: iso ? `${namaHari(iso)}, ${formatTanggal(iso)}` : "",
  });
  const res = await sendViaFonnte(guest.phone, text);
  if (!res.ok) return { ok: false, error: res.error };
  await markSent(invitation.id, guest.id, "otomatis");
  return { ok: true };
}

/** Dipanggil sekali setelah antrean kirim selesai, supaya daftar diperbarui. */
export async function segarkan(inv: string) {
  await guard(inv);
  refresh();
}

/* ---------- Pesan ---------- */

export async function simpanTemplate(inv: string, _prev: FormState, form: FormData): Promise<FormState> {
  const { id } = await guard(inv);
  const text = String(form.get("template") ?? "").trim();
  if (!text.includes("{link}")) {
    return { status: "error", message: "Template wajib memuat {link} supaya tamu bisa membuka undangan." };
  }
  await updateTemplate(id, text);
  refresh();
  return { status: "ok", message: "Template disimpan." };
}

/* ---------- Isi undangan ---------- */

export async function simpanIsi(inv: string, _prev: FormState, form: FormData): Promise<FormState> {
  const invitation = await guard(inv);
  const res = kontenDariForm(form, invitation.content);
  if (!res.ok) return { status: "error", message: res.error };
  await updateInvitationContent(invitation.id, res.konten);
  updateTag(`undangan:${invitation.slug}`);
  refresh();
  return { status: "ok", message: "Isi undangan disimpan. Tamu langsung melihat versi baru." };
}

/* ---------- Foto ---------- */

async function simpanDaftarFoto(i: Invitation, foto: Invitation["content"]["foto"]) {
  await updateInvitationContent(i.id, { ...i.content, foto });
  updateTag(`undangan:${i.slug}`);
  refresh();
}

/** Satu foto per panggilan, sudah diperkecil di peramban pengunggah. */
export async function tambahFoto(inv: string, form: FormData): Promise<FormState> {
  const i = await guard(inv);
  const besar = form.get("besar");
  const kecil = form.get("kecil");
  if (!(besar instanceof File) || !(kecil instanceof File)) return { status: "error", message: "Foto tidak terbaca." };
  try {
    const foto = await simpanFoto(i.id, besar, kecil, Number(form.get("w")), Number(form.get("h")));
    await simpanDaftarFoto(i, [...i.content.foto, foto]);
    return { status: "ok" };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Foto gagal disimpan." };
  }
}

export async function hapusFoto(inv: string, id: string) {
  const i = await guard(inv);
  await hapusFotoDb(i.id, String(id));
  await simpanDaftarFoto(i, i.content.foto.filter((f) => f.id !== id));
}

/** Pindahkan foto ke urutan pertama. */
export async function jadikanFotoUtama(inv: string, id: string) {
  const i = await guard(inv);
  const f = i.content.foto.find((x) => x.id === id);
  if (f) await simpanDaftarFoto(i, [f, ...i.content.foto.filter((x) => x.id !== id)]);
}

/* ---------- Ucapan ---------- */

export async function aturUcapan(inv: string, wishId: number, hidden: boolean) {
  const { id } = await guard(inv);
  await setWishHidden(id, wishId, hidden);
  refresh();
}

export async function hapusUcapan(inv: string, wishId: number) {
  const { id } = await guard(inv);
  await deleteWish(id, wishId);
  refresh();
}
