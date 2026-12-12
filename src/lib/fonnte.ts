import "server-only";

export function gatewayReady(): boolean {
  return Boolean(process.env.FONNTE_TOKEN);
}

export type SendResult = { ok: true } | { ok: false; error: string };

/** Kirim satu pesan lewat Fonnte. Dokumentasi: https://docs.fonnte.com */
export async function sendViaFonnte(phone: string, message: string): Promise<SendResult> {
  const token = process.env.FONNTE_TOKEN;
  if (!token) return { ok: false, error: "Token Fonnte belum diisi di FONNTE_TOKEN." };
  const body = new FormData();
  body.set("target", phone);
  body.set("message", message);
  body.set("countryCode", "62");
  try {
    const res = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: { Authorization: token },
      body,
      signal: AbortSignal.timeout(20000),
    });
    const json = (await res.json().catch(() => null)) as { status?: boolean; reason?: string; detail?: string } | null;
    if (!res.ok || !json?.status) {
      return { ok: false, error: json?.reason || json?.detail || `Fonnte menolak (HTTP ${res.status}).` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menghubungi Fonnte." };
  }
}
