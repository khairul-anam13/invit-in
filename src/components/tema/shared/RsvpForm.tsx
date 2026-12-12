"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { kirimPangestu, type PangestuState } from "@/app/actions";
import { COPY, type Lang } from "./copy";
import { sawurKembang, type Rupa } from "./melati";
import { buzz } from "./store";
import type { Cx } from "./types";

type Props = {
  inv: string;
  slug: string | null;
  defaultName: string;
  previous: { attendance: "hadir" | "tidak"; pax: number | null } | null;
  cx: Cx;
  lang: Lang;
  rupa?: Rupa;
};

/** Konfirmasi kehadiran dan ucapan. Gaya diambil dari CSS module tema lewat cx. */
export function RsvpForm({ inv, slug, defaultName, previous, cx, lang, rupa = "melati" }: Props) {
  const t = COPY[lang];
  const [state, action, pending] = useActionState<PangestuState, FormData>(kirimPangestu, { status: "idle" });
  const [attendance, setAttendance] = useState<"hadir" | "tidak" | "">(previous?.attendance ?? "");
  const [pax, setPax] = useState(previous?.pax ?? 1);
  const [editing, setEditing] = useState(false);
  const [dismissed, setDismissed] = useState<PangestuState | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (state.status !== "ok") return;
    if (state.saved) router.refresh();
    buzz([15, 50, 15]);
    sawurKembang(state.attendance === "hadir" ? 34 : 22, rupa);
  }, [state, router, rupa]);

  const justSent = state.status === "ok" && state !== dismissed;
  const showDone = justSent || (previous !== null && !editing && state.status === "idle");
  if (showDone) {
    const att = justSent ? state.attendance : previous?.attendance;
    return (
      <div className={cx.rsvpDone} role="status">
        <p className={cx.rsvpDoneTitle}>{att === "hadir" ? t.tercatatHadir(pax) : t.tercatatTidak}</p>
        <p>{justSent ? state.message : t.sudah}</p>
        <button
          type="button"
          className={cx.linkButton}
          onClick={() => {
            setDismissed(state);
            setEditing(true);
          }}
        >
          {t.ubah}
        </button>
      </div>
    );
  }

  return (
    <form action={action} className={cx.form}>
      <input type="hidden" name="inv" value={inv} />
      <input type="hidden" name="slug" value={slug ?? ""} />
      <input type="hidden" name="lang" value={lang} />
      <div className={cx.hp} aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className={cx.field}>
        <span className={cx.fieldLabel}>{t.nama}</span>
        <input name="name" defaultValue={defaultName} required maxLength={60} autoComplete="name" className={cx.input} />
      </label>

      <fieldset className={cx.field}>
        <legend className={cx.fieldLabel}>{t.kehadiran}</legend>
        <div className={cx.choices}>
          <label className={cx.choice}>
            <input
              type="radio"
              name="attendance"
              value="hadir"
              checked={attendance === "hadir"}
              onChange={() => setAttendance("hadir")}
              required
            />
            <span>{t.hadir}</span>
          </label>
          <label className={cx.choice}>
            <input
              type="radio"
              name="attendance"
              value="tidak"
              checked={attendance === "tidak"}
              onChange={() => setAttendance("tidak")}
            />
            <span>{t.tidak}</span>
          </label>
        </div>
      </fieldset>

      {attendance === "hadir" && (
        <div className={cx.field}>
          <span className={cx.fieldLabel} id={`pax-${inv}`}>{t.jumlah}</span>
          <div className={cx.stepper} role="group" aria-labelledby={`pax-${inv}`}>
            <button type="button" onClick={() => setPax((n) => Math.max(1, n - 1))} aria-label="Kurangi">
              −
            </button>
            <output aria-live="polite">{pax} orang</output>
            <button type="button" onClick={() => setPax((n) => Math.min(10, n + 1))} aria-label="Tambah">
              +
            </button>
          </div>
          <input type="hidden" name="pax" value={pax} />
        </div>
      )}

      <label className={cx.field}>
        <span className={cx.fieldLabel}>{t.ucapan}</span>
        <textarea name="message" rows={4} maxLength={500} className={cx.input} placeholder={t.bolehKosong} />
      </label>

      {state.status === "error" && (
        <p className={cx.formError} role="alert">
          {state.message}
        </p>
      )}

      <button type="submit" className={cx.buttonSolid} disabled={pending}>
        {pending ? t.mengirim : t.kirim}
      </button>
    </form>
  );
}
