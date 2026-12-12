"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { checkOwnerPassword } from "@/lib/auth";
import { getSession } from "@/lib/admin";
import {
  cleanSlug,
  createInvitation,
  deleteInvitation,
  generatePassword,
  getInvitation,
  RESERVED_SLUGS,
  setClientPassword,
  slugTaken,
  updateInvitationMeta,
  updateInvitationTheme,
  type InvitationInput,
  type Status,
} from "@/lib/invitations";
import { kontenKosong } from "@/lib/konten";
import { keAksaraJawa } from "@/lib/aksara";
import { TEMA_IDS, temaInfo } from "@/lib/tema";
import { setSession } from "@/lib/session";

export type AdminState = {
  status: "idle" | "ok" | "error";
  message?: string;
  password?: string;
  slug?: string;
  id?: number;
};

async function guard() {
  const s = await getSession();
  if (s?.role !== "owner") throw new Error("Sesi pemilik habis. Silakan masuk lagi.");
}

const str = (form: FormData, key: string, max = 200) => String(form.get(key) ?? "").trim().slice(0, max);

function rupiah(raw: string): number {
  const n = Number(raw.replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? Math.min(n, 1_000_000_000) : 0;
}

async function validSlug(raw: string, exceptId?: number): Promise<{ slug: string } | { error: string }> {
  const slug = cleanSlug(raw);
  if (slug.length < 3) return { error: "Alamat undangan minimal 3 huruf (huruf kecil, angka, tanda minus)." };
  if (RESERVED_SLUGS.has(slug)) return { error: `"${slug}" dipakai sistem. Pilih alamat lain.` };
  if (await slugTaken(slug, exceptId)) return { error: `Alamat "${slug}" sudah dipakai undangan lain.` };
  return { slug };
}

function readMeta(form: FormData, slug: string): InvitationInput {
  const theme = str(form, "theme", 40);
  const status = (["draf", "aktif", "nonaktif"] as Status[]).find((x) => x === form.get("status")) ?? "draf";
  const until = str(form, "activeUntil", 10);
  return {
    slug,
    theme: TEMA_IDS.includes(theme) ? theme : TEMA_IDS[0],
    status,
    clientName: str(form, "clientName", 120),
    clientPhone: str(form, "clientPhone", 30) || null,
    price: rupiah(str(form, "price", 20)),
    paid: form.get("paid") === "on",
    activeUntil: /^\d{4}-\d{2}-\d{2}$/.test(until) ? until : null,
    notes: str(form, "notes", 1000),
  };
}

/* ---------- Sesi pemilik ---------- */

export async function masukPemilik(_prev: AdminState, form: FormData): Promise<AdminState> {
  if (!process.env.ADMIN_PASSWORD) return { status: "error", message: "ADMIN_PASSWORD belum diatur di server." };
  if (!checkOwnerPassword(String(form.get("password") ?? ""))) return { status: "error", message: "Kata sandi salah." };
  await setSession({ role: "owner" });
  redirect("/admin");
}

/* ---------- Undangan ---------- */

export async function buatUndangan(_prev: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const wanita = str(form, "wanita", 80);
  const pria = str(form, "pria", 80);
  const wanitaP = str(form, "wanitaPanggilan", 40) || wanita.split(/\s+/)[0] || "";
  const priaP = str(form, "priaPanggilan", 40) || pria.split(/\s+/)[0] || "";
  const tanggal = str(form, "tanggal", 10);
  if (!str(form, "clientName")) return { status: "error", message: "Nama klien wajib diisi." };
  if (!wanita || !pria) return { status: "error", message: "Nama kedua mempelai wajib diisi." };

  const checked = await validSlug(str(form, "slug", 60) || `${wanitaP}-${priaP}`);
  if ("error" in checked) return { status: "error", message: checked.error };

  const meta = readMeta(form, checked.slug);
  const konten = kontenKosong();
  konten.wanita = { ...konten.wanita, nama: wanita, panggilan: wanitaP, aksara: keAksaraJawa(wanitaP) };
  konten.pria = { ...konten.pria, nama: pria, panggilan: priaP, aksara: keAksaraJawa(priaP) };
  konten.musik = temaInfo(meta.theme).musik;
  if (/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) konten.acara = konten.acara.map((a) => ({ ...a, tanggal }));
  if (meta.theme === "janur-lurik") {
    konten.pembuka = "Kanthi nyuwun sih rahmat saha ridhonipun Gusti Allah SWT, kula badhe ngawontenaken pawiwahan putra-putri kula:";
    konten.ajakan = "Kanthi andhaping manah, nyuwun sih karawuhan panjenengan sekaliyan, mbenjing ing:";
    konten.pengundang.salam = "Atur taklim kula,";
  }

  const id = await createInvitation(meta, konten);
  const password = generatePassword();
  await setClientPassword(id, password);
  refresh();
  return { status: "ok", id, slug: checked.slug, password, message: "Undangan dibuat." };
}

export async function simpanSewa(id: number, _prev: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const inv = await getInvitation(id);
  if (!inv) return { status: "error", message: "Undangan tidak ditemukan." };
  const checked = await validSlug(str(form, "slug", 60), id);
  if ("error" in checked) return { status: "error", message: checked.error };
  await updateInvitationMeta(id, { ...readMeta(form, checked.slug), theme: inv.theme });
  updateTag(`undangan:${inv.slug}`);
  if (checked.slug !== inv.slug) {
    updateTag(`undangan:${checked.slug}`);
    redirect(`/admin/undangan/${id}`);
  }
  refresh();
  return { status: "ok", message: "Data sewa disimpan." };
}

export async function gantiTema(id: number, tema: string): Promise<AdminState> {
  await guard();
  const inv = await getInvitation(id);
  if (!inv || !TEMA_IDS.includes(tema)) return { status: "error", message: "Tema tidak dikenal." };
  await updateInvitationTheme(id, tema);
  updateTag(`undangan:${inv.slug}`);
  refresh();
  return { status: "ok", message: `Tema diganti ke ${temaInfo(tema).nama}.` };
}

export async function resetSandi(id: number): Promise<AdminState> {
  await guard();
  const inv = await getInvitation(id);
  if (!inv) return { status: "error", message: "Undangan tidak ditemukan." };
  const password = generatePassword();
  await setClientPassword(id, password);
  refresh();
  return { status: "ok", password, slug: inv.slug, message: "Kata sandi baru dibuat. Sandi lama tidak berlaku lagi." };
}

export async function hapusUndangan(id: number, _prev: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const inv = await getInvitation(id);
  if (!inv) return { status: "error", message: "Undangan tidak ditemukan." };
  if (str(form, "konfirmasi", 60) !== inv.slug) {
    return { status: "error", message: `Ketik "${inv.slug}" untuk memastikan.` };
  }
  await deleteInvitation(id);
  updateTag(`undangan:${inv.slug}`);
  redirect("/admin");
}
