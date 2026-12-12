"use client";

import { createContext, useActionState, useContext, useMemo, useRef, useState, useTransition } from "react";
import type { Guest } from "@/lib/guests";
import { formatPhone } from "@/lib/phone";
import { guestUrl, renderMessage, waLink } from "@/lib/message";
import {
  batalTerkirim,
  hapusTamu,
  imporTamu,
  kirimOtomatis,
  segarkan,
  tambahTamu,
  tandaiTerkirim,
  ubahTamu,
  type FormState,
} from "@/app/kelola/actions";
import s from "./kelola.module.css";

type Props = {
  inv: string;
  guests: Guest[];
  template: string;
  baseUrl: string;
  gateway: boolean;
  pasangan: string;
  tanggal: string;
};

/** Slug undangan yang sedang dikelola, dipakai setiap aksi server. */
const InvCtx = createContext("");

type Filter = "semua" | "belum" | "terkirim" | "dibuka" | "hadir" | "tidak" | "tanpa-nomor";

const FILTERS: { id: Filter; label: string; test: (g: Guest) => boolean }[] = [
  { id: "semua", label: "Semua", test: () => true },
  { id: "belum", label: "Belum dikirim", test: (g) => !g.sentAt },
  { id: "terkirim", label: "Terkirim", test: (g) => Boolean(g.sentAt) },
  { id: "dibuka", label: "Sudah dibuka", test: (g) => Boolean(g.openedAt) },
  { id: "hadir", label: "Hadir", test: (g) => g.attendance === "hadir" },
  { id: "tidak", label: "Berhalangan", test: (g) => g.attendance === "tidak" },
  { id: "tanpa-nomor", label: "Tanpa nomor", test: (g) => !g.phone },
];

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function GuestManager(props: Props) {
  return (
    <InvCtx value={props.inv}>
      <Manager {...props} />
    </InvCtx>
  );
}

function Manager({ inv, guests, template, baseUrl, gateway, pasangan, tanggal }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<number | null>(null);
  const [queue, setQueue] = useState<Guest[] | null>(null);
  const [auto, setAuto] = useState<Guest[] | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const messageFor = (g: Guest) =>
    renderMessage(template, { nama: g.name, link: guestUrl(baseUrl, inv, g.slug), kelompok: g.grp, pasangan, tanggal });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const test = FILTERS.find((f) => f.id === filter)!.test;
    return guests.filter(
      (g) =>
        test(g) &&
        (!q || g.name.toLowerCase().includes(q) || (g.grp ?? "").toLowerCase().includes(q) || (g.phone ?? "").includes(q)),
    );
  }, [guests, query, filter]);

  const stats = useMemo(() => {
    const hadir = guests.filter((g) => g.attendance === "hadir");
    return {
      total: guests.length,
      terkirim: guests.filter((g) => g.sentAt).length,
      dibuka: guests.filter((g) => g.openedAt).length,
      hadir: hadir.length,
      orang: hadir.reduce((n, g) => n + (g.pax ?? 1), 0),
      tidak: guests.filter((g) => g.attendance === "tidak").length,
    };
  }, [guests]);

  const selectedGuests = guests.filter((g) => selected.has(g.id));
  const allVisibleSelected = visible.length > 0 && visible.every((g) => selected.has(g.id));

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visible.forEach((g) => next.delete(g.id));
      else visible.forEach((g) => next.add(g.id));
      return next;
    });
  }

  async function copyLink(g: Guest) {
    const url = guestUrl(baseUrl, inv, g.slug);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Salin link ini:", url);
    }
    setCopied(g.id);
    setTimeout(() => setCopied((c) => (c === g.id ? null : c)), 1800);
  }

  function remove(ids: number[], label: string) {
    if (!window.confirm(`Hapus ${label}? Data RSVP tamu ikut hilang.`)) return;
    startTransition(async () => {
      await hapusTamu(inv, ids);
      setSelected(new Set());
    });
  }

  return (
    <>
      <div className={s.stats}>
        <Stat n={stats.total} label="tamu" />
        <Stat n={stats.terkirim} label="terkirim" />
        <Stat n={stats.dibuka} label="dibuka" />
        <Stat n={stats.orang} label={`orang hadir (${stats.hadir} tamu)`} />
        <Stat n={stats.tidak} label="berhalangan" />
      </div>

      <AddGuest />
      <ImportGuests />

      <div className={s.toolbar}>
        <input
          type="search"
          className={s.input}
          placeholder="Cari nama, kelompok, atau nomor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Cari tamu"
        />
        <a className={s.btnGhost} href={`/kelola/${inv}/ekspor`} download>
          Unduh CSV
        </a>
      </div>
      <div className={s.chips} role="group" aria-label="Saring tamu">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={s.chip}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className={`${s.small} ${s.muted}`} style={{ margin: "0.75rem 0 0.5rem" }}>
        <label style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}>
          <input type="checkbox" className={s.check} checked={allVisibleSelected} onChange={toggleAllVisible} />
          Pilih semua yang tampil ({visible.length})
        </label>
      </p>

      {visible.length === 0 ? (
        <p className={s.empty}>
          {guests.length === 0
            ? "Belum ada tamu. Tambahkan satu per satu atau tempel daftar lewat Impor banyak tamu."
            : "Tidak ada tamu yang cocok dengan pencarian ini."}
        </p>
      ) : (
        <ul className={s.list}>
          {visible.map((g) => (
            <li key={g.id} className={s.item}>
              <input
                type="checkbox"
                className={s.check}
                checked={selected.has(g.id)}
                onChange={() => toggle(g.id)}
                aria-label={`Pilih ${g.name}`}
              />
              {editing === g.id ? (
                <EditGuest guest={g} onDone={() => setEditing(null)} />
              ) : (
                <div>
                  <p className={s.itemName}>{g.name}</p>
                  <p className={s.meta}>
                    {g.phone ? formatPhone(g.phone) : "Tanpa nomor"}
                    {g.grp ? `, ${g.grp}` : ""}
                  </p>
                  <div className={s.badges}>
                    {g.sentAt ? (
                      <span className={s.badge} data-tone="sent">
                        Terkirim {g.sentVia === "otomatis" ? "otomatis" : ""} {fmtTanggal.format(new Date(g.sentAt))}
                      </span>
                    ) : (
                      <span className={s.badge}>Belum dikirim</span>
                    )}
                    {g.openedAt && (
                      <span className={s.badge} data-tone="open">Dibuka {fmtTanggal.format(new Date(g.openedAt))}</span>
                    )}
                    {g.attendance === "hadir" && <span className={s.badge} data-tone="yes">Hadir {g.pax ?? 1} orang</span>}
                    {g.attendance === "tidak" && <span className={s.badge} data-tone="no">Berhalangan</span>}
                  </div>
                </div>
              )}
              {editing !== g.id && (
                <div className={s.actions}>
                  <a
                    className={s.btn}
                    data-wa=""
                    href={waLink(g.phone, messageFor(g))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => startTransition(() => tandaiTerkirim(inv, g.id))}
                  >
                    {g.phone ? "Kirim WA" : "Kirim WA (pilih kontak)"}
                  </a>
                  <button type="button" className={s.btnGhost} onClick={() => copyLink(g)}>
                    {copied === g.id ? "Tersalin" : "Salin link"}
                  </button>
                  <button type="button" className={s.btnGhost} onClick={() => setEditing(g.id)}>
                    Ubah
                  </button>
                  {g.sentAt && (
                    <button type="button" className={s.btnGhost} onClick={() => startTransition(() => batalTerkirim(inv, g.id))}>
                      Tandai belum dikirim
                    </button>
                  )}
                  <button type="button" className={s.btnDanger} onClick={() => remove([g.id], g.name)}>
                    Hapus
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {selected.size > 0 && (
        <div className={s.selectBar}>
          <div className={s.selectBarInner}>
            <span className={s.grow}>{selected.size} dipilih</span>
            <button type="button" className={s.btn} onClick={() => setQueue(selectedGuests)}>
              Kirim satu per satu
            </button>
            {gateway && (
              <button
                type="button"
                className={s.btn}
                onClick={() => setAuto(selectedGuests)}
                disabled={!selectedGuests.some((g) => g.phone)}
              >
                Kirim otomatis
              </button>
            )}
            <button
              type="button"
              className={s.btnGhost}
              onClick={() => remove([...selected], `${selected.size} tamu`)}
            >
              Hapus
            </button>
            <button type="button" className={s.btnGhost} onClick={() => setSelected(new Set())}>
              Batal
            </button>
          </div>
        </div>
      )}

      {queue && (
        <ManualQueue
          guests={queue}
          messageFor={messageFor}
          onClose={() => {
            setQueue(null);
            setSelected(new Set());
          }}
        />
      )}
      {auto && (
        <AutoSender
          guests={auto}
          onClose={() => {
            setAuto(null);
            setSelected(new Set());
          }}
        />
      )}
    </>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className={s.stat}>
      <b>{n}</b>
      <span>{label}</span>
    </div>
  );
}

function AddGuest() {
  const [state, action, pending] = useActionState<FormState, FormData>(tambahTamu.bind(null, useContext(InvCtx)), { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <details className={s.panel}>
      <summary>Tambah tamu</summary>
      <form ref={formRef} action={action} className={s.panelBody}>
        <label className={s.label}>
          Nama tamu
          <input name="name" required className={s.input} placeholder="Bp. Sutrisno lan Ibu" />
        </label>
        <div className={s.row2}>
          <label className={s.label}>
            Nomor WhatsApp
            <input name="phone" inputMode="tel" className={s.input} placeholder="0812xxxxxxxx" />
          </label>
          <label className={s.label}>
            Kelompok
            <input name="grp" className={s.input} placeholder="Tetangga, keluarga, kantor" />
          </label>
        </div>
        {state.status !== "idle" && (
          <p className={state.status === "ok" ? s.ok : s.err} role="status">{state.message}</p>
        )}
        <div>
          <button className={s.btn} disabled={pending}>{pending ? "Menyimpan…" : "Simpan tamu"}</button>
        </div>
      </form>
    </details>
  );
}

function ImportGuests() {
  const [state, action, pending] = useActionState<FormState, FormData>(imporTamu.bind(null, useContext(InvCtx)), { status: "idle" });
  return (
    <details className={s.panel}>
      <summary>Impor banyak tamu</summary>
      <form action={action} className={s.panelBody}>
        <p className={`${s.small} ${s.muted}`}>
          Satu baris untuk satu tamu: <span className={s.code}>Nama, nomor, kelompok</span>. Nomor dan kelompok
          boleh kosong. Bisa juga tempel langsung dari Excel atau Google Sheets.
        </p>
        <textarea
          name="lines"
          rows={7}
          required
          className={s.input}
          placeholder={"Bp. Darmo lan Ibu, 081234567890, Tetangga\nMas Yoga, 085712345678\nKel. Bp. Slamet"}
        />
        <label className={s.label}>
          Kelompok untuk baris tanpa kelompok
          <input name="grp" className={s.input} placeholder="Boleh kosong" />
        </label>
        {state.status !== "idle" && (
          <p className={state.status === "ok" ? s.ok : s.err} role="status">{state.message}</p>
        )}
        <div>
          <button className={s.btn} disabled={pending}>{pending ? "Mengimpor…" : "Impor"}</button>
        </div>
      </form>
    </details>
  );
}

function EditGuest({ guest, onDone }: { guest: Guest; onDone: () => void }) {
  const inv = useContext(InvCtx);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      className={s.panelBody}
      style={{ padding: 0 }}
      action={(fd) =>
        startTransition(async () => {
          const res = await ubahTamu(inv, guest.id, {
            name: String(fd.get("name") ?? ""),
            phone: String(fd.get("phone") ?? ""),
            grp: String(fd.get("grp") ?? ""),
          });
          if (res.status === "error") setError(res.message ?? "Gagal menyimpan.");
          else onDone();
        })
      }
    >
      <label className={s.label}>
        Nama
        <input name="name" defaultValue={guest.name} required className={s.input} />
      </label>
      <label className={s.label}>
        Nomor WhatsApp
        <input name="phone" defaultValue={guest.phone ? formatPhone(guest.phone) : ""} inputMode="tel" className={s.input} />
      </label>
      <label className={s.label}>
        Kelompok
        <input name="grp" defaultValue={guest.grp ?? ""} className={s.input} />
      </label>
      {error && <p className={s.err}>{error}</p>}
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button className={s.btn} disabled={pending}>Simpan</button>
        <button type="button" className={s.btnGhost} onClick={onDone}>Batal</button>
      </div>
    </form>
  );
}

/** Buka WhatsApp untuk tiap tamu secara bergantian. Peramban memblokir banyak tab sekaligus, jadi satu klik satu tamu. */
function ManualQueue({
  guests,
  messageFor,
  onClose,
}: {
  guests: Guest[];
  messageFor: (g: Guest) => string;
  onClose: () => void;
}) {
  const inv = useContext(InvCtx);
  const [i, setI] = useState(0);
  const [, startTransition] = useTransition();
  const g = guests[i];
  const done = i >= guests.length;

  return (
    <div className={s.dialog} role="dialog" aria-modal="true" aria-label="Kirim satu per satu">
      <div className={s.sheet}>
        {done ? (
          <>
            <p className={s.h1}>Selesai</p>
            <p>{guests.length} tamu sudah dibukakan WhatsApp-nya.</p>
            <button className={s.btn} onClick={onClose}>Tutup</button>
          </>
        ) : (
          <>
            <p className={`${s.small} ${s.muted}`}>
              Tamu {i + 1} dari {guests.length}
            </p>
            <div className={s.progress}>
              <span style={{ width: `${(i / guests.length) * 100}%` }} />
            </div>
            <p className={s.itemName}>{g.name}</p>
            <p className={s.meta}>{g.phone ? formatPhone(g.phone) : "Tanpa nomor, pilih kontak di WhatsApp"}</p>
            <div className={s.preview}>{messageFor(g)}</div>
            <a
              className={s.btn}
              data-wa=""
              href={waLink(g.phone, messageFor(g))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                startTransition(() => tandaiTerkirim(inv, g.id));
                setI((n) => n + 1);
              }}
            >
              Buka WhatsApp
            </a>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="button" className={s.btnGhost} onClick={() => setI((n) => n + 1)}>
                Lewati
              </button>
              <button type="button" className={s.btnGhost} onClick={onClose}>
                Berhenti
              </button>
            </div>
            <p className={`${s.small} ${s.muted}`}>
              Setelah menekan kirim di WhatsApp, kembali ke halaman ini untuk tamu berikutnya.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

type LogLine = { name: string; ok: boolean; error?: string };

/** Kirim lewat Fonnte satu per satu dengan jeda acak, supaya nomor pengirim tidak ditandai spam. */
function AutoSender({ guests, onClose }: { guests: Guest[]; onClose: () => void }) {
  const inv = useContext(InvCtx);
  const targets = guests.filter((g) => g.phone);
  const skipped = guests.length - targets.length;
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const stopRef = useRef(false);

  async function run() {
    setRunning(true);
    stopRef.current = false;
    for (let k = 0; k < targets.length; k++) {
      if (stopRef.current) break;
      const g = targets[k];
      let res: { ok: boolean; error?: string };
      try {
        res = await kirimOtomatis(inv, g.id);
      } catch (e) {
        res = { ok: false, error: e instanceof Error ? e.message : "Gagal" };
      }
      setLog((l) => [...l, { name: g.name, ...res }]);
      if (k < targets.length - 1 && !stopRef.current) await sleep(4000 + Math.random() * 5000);
    }
    await segarkan(inv).catch(() => {});
    setRunning(false);
    setFinished(true);
  }

  const sent = log.filter((l) => l.ok).length;

  return (
    <div className={s.dialog} role="dialog" aria-modal="true" aria-label="Kirim otomatis">
      <div className={s.sheet}>
        <p className={s.h1}>Kirim otomatis</p>
        <p>
          {targets.length} tamu akan dikirimi pesan lewat Fonnte, dengan jeda 4 sampai 9 detik per pesan.
          {skipped > 0 ? ` ${skipped} tamu tanpa nomor dilewati.` : ""} Biarkan halaman ini tetap terbuka.
        </p>
        <div className={s.progress}>
          <span style={{ width: `${(log.length / Math.max(targets.length, 1)) * 100}%` }} />
        </div>
        <p className={s.small}>
          {log.length} dari {targets.length} diproses, {sent} berhasil.
        </p>
        {log.length > 0 && (
          <ul className={s.log}>
            {log.map((l, k) => (
              <li key={k} className={l.ok ? s.ok : s.err}>
                {l.name}: {l.ok ? "terkirim" : l.error}
              </li>
            ))}
          </ul>
        )}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {!running && !finished && (
            <button className={s.btn} onClick={run} disabled={targets.length === 0}>
              Mulai kirim
            </button>
          )}
          {running && (
            <button className={s.btnGhost} onClick={() => (stopRef.current = true)}>
              Hentikan
            </button>
          )}
          {!running && (
            <button className={s.btnGhost} onClick={onClose}>
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
