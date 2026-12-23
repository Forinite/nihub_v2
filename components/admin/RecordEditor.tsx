"use client";

import { Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import {
  type AdminActionState,
  deleteRecordAction,
  saveRecordAction,
} from "@/app/admin/actions";
import Field from "@/components/admin/fields";
import RecordPreview from "@/components/admin/RecordPreview";
import { bai600, bai700, pop400 } from "@/components/fontAids/Fonts";
import type { AdminContentRow, FieldGroup, SectionDef } from "@/lib/admin/sections";
import { getInitialValues, rgb, text } from "@/lib/admin/values";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A3FA0]";
const quietButton = `h-11 cursor-pointer rounded-[10px] px-5 text-[13px] ${bai700} ${focusRing}`;

const isHeadline = (section: SectionDef, values: AdminContentRow) =>
  section.id === "events" && values.is_headline === true;

/**
 * The edit panel: the item's real card on one side, updating as you type, and
 * the form on the other.
 */
export default function RecordEditor({
  section,
  row,
  rows,
  index,
  onClose,
  onDone,
}: {
  section: SectionDef;
  /** The item to edit, or null to add a new one. */
  row: AdminContentRow | null;
  rows: AdminContentRow[];
  index: number;
  onClose: () => void;
  onDone: (result: AdminActionState) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [initial] = useState(() =>
    getInitialValues(
      section,
      row,
      rows.reduce((next, item) => Math.max(next, Number(item.sort_order) + 1), 0)
    )
  );
  const [values, setValues] = useState(initial);
  const [result, setResult] = useState<AdminActionState | null>(null);
  const [confirming, setConfirming] = useState<"delete" | "discard" | null>(null);
  const [view, setView] = useState<"form" | "preview">("form");
  const [saving, startSaving] = useTransition();
  const [deleting, startDeleting] = useTransition();
  const busy = saving || deleting;

  const id = row ? text(row, "id") : null;
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const errors = result?.fieldErrors ?? {};
  const groups = [...new Set(section.fields.map((field) => field.group))] as FieldGroup[];
  const usedImages = rows.filter((item) => item !== row).map((item) => text(item, "image_path"));
  const name = row ? text(row, section.nameKey) : "";

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  // Bring the first problem into view after a failed save.
  useEffect(() => {
    const first = Object.keys(result?.fieldErrors ?? {})[0];
    if (!first) return;
    const field = form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    field?.scrollIntoView({ block: "center" });
    field?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
  }, [result]);

  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirming("discard");
    else onClose();
  };

  const change = (key: string, value: unknown) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) {
      setResult((current) => {
        if (!current?.fieldErrors) return current;
        const rest = { ...current.fieldErrors };
        delete rest[key];
        return Object.keys(rest).length ? { ...current, fieldErrors: rest } : null;
      });
    }
  };

  const run = async (action: () => Promise<AdminActionState>) => {
    try {
      const next = await action();
      if (next.success) onDone(next);
      else setResult(next);
    } catch {
      setResult({
        success: false,
        message: "Couldn't reach the server. Your changes are still here, so try again.",
      });
    }
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    setView("form");
    startSaving(() => run(() => saveRecordAction(section.id, id, values)));
  };

  const remove = () => {
    if (!id) return;
    setConfirming(null);
    startDeleting(() => run(() => deleteRecordAction(section.id, id)));
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && requestClose()}
      className="admin-panel m-0 ml-auto h-dvh max-h-none w-full max-w-[1080px] bg-white text-[#2B1043] lg:rounded-l-2xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 px-6 py-4 text-white base-purple-bg md:px-8">
          <div className="min-w-0">
            <h2
              id="editor-title"
              className={`truncate text-[22px] uppercase leading-8 tracking-[-0.5px] ${bai700}`}
            >
              {row ? name || `Edit ${section.noun}` : `New ${section.noun}`}
            </h2>
            <p className={`text-[13px] text-[#C4B8D3] ${pop400}`}>
              {row ? `Editing in ${section.label}` : `Adding to ${section.label}`}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={requestClose}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#FFFFFF1A] transition-colors hover:bg-[#FFFFFF33] focus-visible:outline-2 focus-visible:outline-[#FFB234]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <div role="group" aria-label="View" className="flex shrink-0 gap-2 border-b border-[#2B104314] px-6 py-3 lg:hidden">
          {(["form", "preview"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`h-9 flex-1 cursor-pointer rounded-full text-[13px] capitalize ${bai600} ${focusRing} ${
                view === option ? "bg-[#2B1043] text-white" : "bg-[#2B10430F] text-[#6B5B8A]"
              }`}
            >
              {option === "form" ? "Details" : "Preview"}
            </button>
          ))}
        </div>

        <div className="flex min-h-0 flex-1">
          <div
            className={`${view === "preview" ? "block" : "hidden"} w-full shrink-0 overflow-y-auto lg:block lg:w-[432px] ${
              section.id === "event-impact" ? "base-purple-bg" : "pink-bg admin-dots"
            }`}
          >
            <div className="flex min-h-full flex-col justify-center px-6 py-10 md:px-8">
              <div inert className="mx-auto w-full max-w-[380px] [&>*]:w-full">
                <RecordPreview
                  sectionId={section.id}
                  row={values}
                  index={index}
                  large={isHeadline(section, values)}
                />
              </div>
              <p
                className={`pt-6 text-center text-[12px] ${pop400} ${
                  section.id === "event-impact" ? "text-[#C4B8D3]" : "text-[#6B5B8A]"
                }`}
              >
                This is how it will look on the website.
              </p>
            </div>
          </div>

          <form
            ref={form}
            id="record-form"
            noValidate
            onSubmit={save}
            className={`${view === "form" ? "block" : "hidden"} min-w-0 flex-1 overflow-y-auto lg:block`}
          >
            {groups.map((group) => (
              <fieldset key={group} className="border-b border-[#2B104314] px-6 py-7 last:border-0 md:px-8">
                <legend className="contents">
                  <span className={`block text-[17px] text-[#2B1043] ${bai700}`}>{group}</span>
                </legend>
                <div className="grid gap-x-5 gap-y-6 pt-5 sm:grid-cols-2">
                  {section.fields
                    .filter((field) => field.group === group)
                    .map((field) => (
                      <div key={field.key} className={field.half ? "" : "sm:col-span-2"}>
                        <Field
                          field={field}
                          value={values[field.key]}
                          error={errors[field.key]}
                          onChange={(value) => change(field.key, value)}
                          accent={rgb(values)}
                          usedImages={usedImages}
                        />
                      </div>
                    ))}
                </div>
              </fieldset>
            ))}
          </form>
        </div>

        <footer className="shrink-0 border-t border-[#2B10431F] bg-white px-6 py-4 md:px-8">
          {result && !result.success && !confirming && (
            <p role="alert" className={`pb-3 text-[13px] text-[#B91C1C] ${pop400}`}>
              {result.message}
            </p>
          )}

          {confirming ? (
            <div role="alertdialog" aria-labelledby="confirm-text" className="flex flex-wrap items-center justify-between gap-3">
              <p id="confirm-text" className={`text-[14px] ${bai600}`}>
                {confirming === "delete"
                  ? `Delete “${name}” for good? This can't be undone.`
                  : "Discard your unsaved changes?"}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirming(null)}
                  className={`${quietButton} border border-[#2B104340] text-[#2B1043] hover:bg-[#2B10430A]`}
                >
                  {confirming === "delete" ? "Keep it" : "Keep editing"}
                </button>
                <button
                  type="button"
                  onClick={confirming === "delete" ? remove : onClose}
                  className={`${quietButton} bg-[#B91C1C] text-white hover:bg-[#991B1B]`}
                >
                  {confirming === "delete" ? "Delete" : "Discard"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              {row ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirming("delete")}
                  className={`${quietButton} -ml-3 flex items-center gap-2 !px-3 text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={requestClose}
                  className={`${quietButton} hidden border border-[#2B104340] text-[#2B1043] hover:bg-[#2B10430A] disabled:opacity-50 sm:block`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="record-form"
                  disabled={busy || (Boolean(row) && !dirty)}
                  className={`${quietButton} text-white base-purple-bg link-shadow transition-opacity disabled:cursor-default disabled:opacity-45 disabled:shadow-none`}
                >
                  {saving ? "Saving…" : row ? "Save changes" : `Add ${section.noun}`}
                </button>
              </div>
            </div>
          )}
        </footer>
      </div>
    </dialog>
  );
}
