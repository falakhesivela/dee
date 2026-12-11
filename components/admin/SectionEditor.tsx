"use client";

import { createContext, use, useEffect, useRef, useState, useTransition } from "react";
import { saveSection, uploadPhoto } from "@/app/admin/actions";
import {
  DAYS,
  emptyItem,
  type Day,
  type DaysField,
  type Field,
  type FieldErrors,
  type ImageField,
  type ListField,
  type Photo,
  type SelectField,
  type StringsField,
  type TextareaField,
  type TextField,
} from "@/lib/content/fields";
import { sections, type SectionKey } from "@/lib/content/sections";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  btnSmall,
  card,
  fieldError,
  fieldHelp,
  fieldLabel,
  input,
} from "./ui";

// The form for one admin section, drawn from the section's field list in
// lib/content/sections.ts. Nothing reaches the website until "Save and
// publish"; the server checks everything again before saving.

type Editor = {
  get: (path: string) => unknown;
  set: (path: string, value: unknown) => void;
  errors: FieldErrors;
  /** Counts photo uploads in progress, so the section can't be saved halfway through one. */
  setUploading: (change: 1 | -1) => void;
};

const EditorContext = createContext<Editor | null>(null);

function useEditor() {
  const editor = use(EditorContext);
  if (!editor) throw new Error("Fields must be inside a SectionEditor.");
  return editor;
}

function getIn(value: unknown, keys: string[]): unknown {
  return keys.reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], value);
}

function setIn(value: unknown, keys: string[], next: unknown): unknown {
  if (keys.length === 0) return next;
  const [key, ...rest] = keys;
  if (Array.isArray(value)) {
    const copy = value.slice();
    copy[Number(key)] = setIn(copy[Number(key)], rest, next);
    return copy;
  }
  const record = (value ?? {}) as Record<string, unknown>;
  return { ...record, [key]: setIn(record[key], rest, next) };
}

const idFor = (path: string) => `field-${path.replaceAll(".", "-")}`;
const join = (path: string, name: string | number) => (path ? `${path}.${name}` : String(name));
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The ids of a field's help and error texts, for aria-describedby. */
function describedBy(id: string, help?: string, error?: string) {
  return [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

type Status = { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

export function SectionEditor({ section, initial }: { section: SectionKey; initial: unknown }) {
  const { fields } = sections[section];
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [uploads, setUploads] = useState(0);
  const [saving, startSaving] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);

  // Warn before leaving the page with unsaved changes: closing the tab, and
  // following a link (which the browser's own warning doesn't cover here).
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      if (!window.confirm("You have changes that aren’t saved. Leave this page without saving them?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  // After a save is refused, move to the first field that needs changing.
  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
  }, [errors]);

  const editor: Editor = {
    get: (path) => getIn(value, path.split(".")),
    set: (path, next) => {
      setValue((v: unknown) => setIn(v, path.split("."), next));
      setErrors((e) => {
        if (!(path in e)) return e;
        const rest = { ...e };
        delete rest[path];
        return rest;
      });
      setStatus((s) => (s.kind === "saved" ? { kind: "idle" } : s));
    },
    errors,
    setUploading: (change) => setUploads((n) => n + change),
  };

  function save() {
    startSaving(async () => {
      const result = await saveSection(section, value);
      if (result.ok) {
        setValue(result.value);
        setSaved(result.value);
        setErrors({});
        setStatus({ kind: "saved" });
      } else {
        setErrors(result.fieldErrors ?? {});
        setStatus({ kind: "error", message: result.error });
      }
    });
  }

  function discard() {
    setValue(saved);
    setErrors({});
    setStatus({ kind: "idle" });
  }

  let message: React.ReactNode;
  if (saving) message = "Saving…";
  else if (uploads > 0) message = "Uploading the photo…";
  else if (status.kind === "error") message = <span className="font-semibold text-[#b42318]">{status.message}</span>;
  else if (dirty) message = "You have changes that aren’t saved yet.";
  else if (status.kind === "saved")
    message = (
      <>
        <strong className="text-navy">Saved.</strong> The website now shows your changes.{" "}
        <a href="/" target="_blank" rel="noopener">
          View the website
        </a>
      </>
    );
  else message = "Make your changes, then save them to update the website.";

  return (
    <EditorContext value={editor}>
      <form
        ref={formRef}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="flex flex-col gap-6"
      >
        <TopLevelFields fields={fields} />

        <div className="sticky bottom-0 z-10 -mx-5 border-t border-line-strong bg-white/95 px-5 py-3.5 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p aria-live="polite" className="m-0 min-w-0 flex-[1_1_260px] text-[15px] leading-[1.5]">
              {message}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {dirty && !saving && (
                <button type="button" onClick={discard} className={btnSecondary}>
                  Undo changes
                </button>
              )}
              <button type="submit" disabled={!dirty || saving || uploads > 0} className={btnPrimary}>
                {saving ? "Saving…" : "Save and publish"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </EditorContext>
  );
}

const isSimple = (f: Field) => f.type !== "group" && f.type !== "list" && f.type !== "strings";

/** Lays out a section: simple fields side by side in one box, groups and lists in their own. */
function TopLevelFields({ fields }: { fields: Field[] }) {
  const blocks: Field[][] = [];
  for (const field of fields) {
    const last = blocks[blocks.length - 1];
    if (isSimple(field) && last && isSimple(last[0])) last.push(field);
    else blocks.push([field]);
  }
  return blocks.map((block) => {
    const first = block[0];
    if (first.type === "list") return <ListInput key={first.name} field={first} path={first.name} />;
    if (first.type === "group" || first.type === "strings") {
      return (
        <div key={first.name} className={`${card} p-5 sm:p-6`}>
          <FieldView field={first} path={first.name} />
        </div>
      );
    }
    return (
      <div key={first.name} className={`${card} flex flex-col gap-5 p-5 sm:p-6`}>
        {block.map((f) => (
          <FieldView key={f.name} field={f} path={f.name} />
        ))}
      </div>
    );
  });
}

function FieldView({ field, path }: { field: Field; path: string }) {
  switch (field.type) {
    case "text":
    case "textarea":
      return <TextInput field={field} path={path} />;
    case "select":
      return <SelectInput field={field} path={path} />;
    case "days":
      return <DaysInput field={field} path={path} />;
    case "image":
      return <PhotoInput field={field} path={path} />;
    case "strings":
      return <StringsInput field={field} path={path} />;
    case "list":
      return <ListInput field={field} path={path} />;
    case "group":
      return (
        <fieldset className="m-0 flex min-w-0 flex-col gap-5 border-0 p-0">
          <legend className="float-left mb-1 w-full p-0">
            <span className="font-display text-[22px] text-navy">{field.label}</span>
            {field.help && <span className={`${fieldHelp} mt-1 block`}>{field.help}</span>}
          </legend>
          {field.fields.map((f) => (
            <FieldView key={f.name} field={f} path={join(path, f.name)} />
          ))}
        </fieldset>
      );
  }
}

function FieldShell({
  id,
  label,
  help,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={fieldLabel}>
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {help && (
        <p id={`${id}-help`} className={fieldHelp}>
          {help}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className={fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}

const inputTypes = { email: "email", phone: "tel", url: "url", time: "time", postcode: "text" } as const;

function TextInput({ field, path }: { field: TextField | TextareaField; path: string }) {
  const { get, set, errors } = useEditor();
  const id = idFor(path);
  const error = errors[path];
  const common = {
    id,
    value: String(get(path) ?? ""),
    maxLength: field.max,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(id, field.help, error),
    className: input,
  };
  return (
    <FieldShell id={id} label={field.label} help={field.help} optional={field.required === false} error={error}>
      {field.type === "textarea" ? (
        <textarea
          {...common}
          rows={field.rows ?? 3}
          onChange={(e) => set(path, e.target.value)}
          className={`${input} resize-y leading-[1.55]`}
        />
      ) : (
        <input
          {...common}
          type={field.format ? inputTypes[field.format] : "text"}
          inputMode={field.format === "postcode" ? "numeric" : undefined}
          onChange={(e) => set(path, e.target.value)}
          className={`${input} ${field.format === "time" || field.format === "postcode" ? "max-w-[160px]" : ""}`}
        />
      )}
    </FieldShell>
  );
}

function SelectInput({ field, path }: { field: SelectField; path: string }) {
  const { get, set, errors } = useEditor();
  const id = idFor(path);
  const error = errors[path];
  return (
    <FieldShell id={id} label={field.label} help={field.help} error={error}>
      <select
        id={id}
        value={String(get(path) ?? "")}
        onChange={(e) => set(path, e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, field.help, error)}
        className={`${input} max-w-[320px]`}
      >
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

function DaysInput({ field, path }: { field: DaysField; path: string }) {
  const { get, set, errors } = useEditor();
  const chosen = (get(path) as Day[] | undefined) ?? [];
  const error = errors[path];
  const id = idFor(path);
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={`${fieldLabel} mb-1.5 p-0`}>{field.label}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2.5">
        {DAYS.map((day, i) => (
          <label key={day} className="inline-flex cursor-pointer items-center gap-2 text-[15px] text-navy">
            <input
              type="checkbox"
              checked={chosen.includes(day)}
              onChange={(e) =>
                set(
                  path,
                  e.target.checked ? DAYS.filter((d) => d === day || chosen.includes(d)) : chosen.filter((d) => d !== day),
                )
              }
              data-invalid={error && i === 0 ? true : undefined}
              className="size-[18px] accent-navy"
            />
            {day}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className={fieldError}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function StringsInput({ field, path }: { field: StringsField; path: string }) {
  const { get, set, errors } = useEditor();
  const items = (get(path) as string[] | undefined) ?? [];
  const id = idFor(path);
  const error = errors[path];
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2.5 border-0 p-0">
      <legend className="mb-1.5 p-0">
        <span className={fieldLabel}>{field.label}</span>
        {field.help && <span className={`${fieldHelp} mt-1 block`}>{field.help}</span>}
      </legend>
      {items.map((item, i) => {
        const itemPath = join(path, i);
        const itemError = errors[itemPath];
        const itemId = idFor(itemPath);
        return (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <input
                id={itemId}
                value={item}
                maxLength={field.max}
                aria-label={`${capitalise(field.itemLabel)} ${i + 1}`}
                aria-invalid={itemError ? true : undefined}
                aria-describedby={itemError ? `${itemId}-error` : undefined}
                onChange={(e) => set(itemPath, e.target.value)}
                className={input}
              />
              <button
                type="button"
                onClick={() => set(path, items.filter((_, j) => j !== i))}
                aria-label={`Remove ${field.itemLabel} ${i + 1}`}
                className={btnSmall}
              >
                Remove
              </button>
            </div>
            {itemError && (
              <p id={`${itemId}-error`} className={fieldError}>
                {itemError}
              </p>
            )}
          </div>
        );
      })}
      {items.length < field.maxItems && (
        <div>
          <button
            type="button"
            onClick={() => {
              set(path, [...items, ""]);
              requestAnimationFrame(() => document.getElementById(idFor(join(path, items.length)))?.focus());
            }}
            className={btnSmall}
          >
            + Add {field.itemLabel === "example" ? "an" : "a"} {field.itemLabel}
          </button>
        </div>
      )}
      {error && (
        <p id={`${id}-error`} className={fieldError} data-invalid="true" tabIndex={-1}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function ListInput({ field, path }: { field: ListField; path: string }) {
  const { get, set, errors } = useEditor();
  const items = (get(path) as Record<string, unknown>[] | undefined) ?? [];
  const error = errors[path];
  const label = capitalise(field.itemLabel);

  function move(from: number, to: number) {
    const next = items.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    set(path, next);
  }

  function remove(i: number) {
    const name = String(items[i]?.title ?? items[i]?.question ?? "").trim();
    const what = name ? `“${name}”` : `this ${field.itemLabel}`;
    if (window.confirm(`Remove ${what}? Nothing changes on the website until you save.`)) {
      set(
        path,
        items.filter((_, j) => j !== i),
      );
    }
  }

  function add() {
    set(path, [...items, emptyItem(field.fields)]);
    const first = field.fields[0];
    requestAnimationFrame(() => document.getElementById(idFor(join(join(path, items.length), first.name)))?.focus());
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby={`${idFor(path)}-heading`}>
      <div className="flex flex-col gap-1">
        <h2 id={`${idFor(path)}-heading`} className="m-0 font-display text-[24px] font-normal text-navy">
          {field.label}
        </h2>
        {field.help && <p className={fieldHelp}>{field.help}</p>}
      </div>
      {items.map((_, i) => (
        <div key={i} className={`${card} flex flex-col gap-5 p-5 sm:p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <h3 className="m-0 text-base font-bold tracking-[0.02em] text-navy">
              {label} {i + 1}
            </h3>
            {!field.fixed && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0}
                  aria-label={`Move ${field.itemLabel} ${i + 1} up`}
                  className={btnSmall}
                >
                  ↑ Up
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === items.length - 1}
                  aria-label={`Move ${field.itemLabel} ${i + 1} down`}
                  className={btnSmall}
                >
                  ↓ Down
                </button>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={items.length <= field.minItems}
                  aria-label={`Remove ${field.itemLabel} ${i + 1}`}
                  className={btnDanger}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          {field.fields.map((f) => (
            <FieldView key={f.name} field={f} path={join(join(path, i), f.name)} />
          ))}
        </div>
      ))}
      {error && (
        <p className={fieldError} data-invalid="true" tabIndex={-1}>
          {error}
        </p>
      )}
      {!field.fixed && items.length < field.maxItems && (
        <div>
          <button type="button" onClick={add} className={btnSecondary}>
            + Add a {field.itemLabel}
          </button>
        </div>
      )}
    </section>
  );
}

/** Shrinks a photo to at most 1600 pixels on its longest side and saves it as a JPEG. */
async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  // JPEGs can't be see-through, so transparent parts of a PNG become white.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/jpeg", 0.85),
  );
}

function PhotoInput({ field, path }: { field: ImageField; path: string }) {
  const { get, set, errors, setUploading } = useEditor();
  const photo = (get(path) as Photo | undefined) ?? { src: "", alt: "" };
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const id = idFor(path);
  const error = uploadError || errors[path];

  async function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setUploading(1);
    setUploadError("");
    try {
      let small: Blob;
      try {
        small = await shrinkPhoto(file);
      } catch {
        setUploadError("That file couldn’t be opened as a photo. Try a JPG or PNG photo.");
        return;
      }
      const form = new FormData();
      form.append("photo", small, "photo.jpg");
      const result = await uploadPhoto(form);
      if (result.ok) set(join(path, "src"), result.src);
      else setUploadError(result.error);
    } catch {
      setUploadError("The photo couldn’t be uploaded. Check your internet connection and try again.");
    } finally {
      setBusy(false);
      setUploading(-1);
    }
  }

  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="mb-1.5 p-0">
        <span className={fieldLabel}>{field.label}</span>
        {field.help && <span className={`${fieldHelp} mt-1 block`}>{field.help}</span>}
      </legend>
      <div className="flex flex-wrap items-start gap-5">
        {photo.src && (
          // A plain <img>: it's a preview of whatever was just uploaded.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.src}
            alt="Current photo"
            className="aspect-[4/3] w-full max-w-[280px] rounded-[3px] border border-card-line object-cover"
          />
        )}
        <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-2">
          <label
            className={`${btnSecondary} w-fit focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold ${busy ? "pointer-events-none opacity-60" : ""}`}
          >
            <input
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={choose}
              disabled={busy}
              aria-describedby={error ? `${id}-error` : undefined}
              data-invalid={error ? true : undefined}
              className="sr-only"
            />
            {busy ? "Uploading…" : "Choose a new photo"}
          </label>
          <p className={fieldHelp}>A JPG, PNG or WebP photo. Large photos are made smaller automatically.</p>
          {error && (
            <p id={`${id}-error`} className={fieldError}>
              {error}
            </p>
          )}
        </div>
      </div>
      <TextInput
        field={{
          type: "text",
          name: "alt",
          label: "Description of the photo",
          help: "For people who can’t see the photo, and for search engines. For example: “Law books and a gavel on a desk”.",
          max: 200,
        }}
        path={join(path, "alt")}
      />
    </fieldset>
  );
}
