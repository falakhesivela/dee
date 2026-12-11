// A small description of every field the owner can edit. The admin editor
// draws its forms from these, and the server checks saved content against the
// same description, so the two can't drift apart.

export type Option = { value: string; label: string };

type Base = {
  name: string;
  label: string;
  /** Shown under the label: where the text appears, or how to fill it in. */
  help?: string;
};

export type TextField = Base & {
  type: "text";
  max: number;
  /** Fields are required unless this is false. */
  required?: boolean;
  format?: "email" | "phone" | "url" | "time" | "postcode" | "slug";
  /** Shown in front of the box, such as the website's address before a page's address. */
  prefix?: string;
};
export type TextareaField = Base & { type: "textarea"; max: number; required?: boolean; rows?: number };
export type SelectField = Base & { type: "select"; options: readonly Option[] };
export type DaysField = Base & { type: "days" };
/** A photo: its address and a short description for people who can't see it. */
export type ImageField = Base & {
  type: "image";
  /** Photos are required unless this is false. */
  required?: boolean;
  /** The shape the website crops the photo to, for the preview. */
  shape?: "landscape" | "portrait" | "wide";
};
/** A tick box: on or off. */
export type ToggleField = Base & { type: "toggle" };
/** A colour, saved as "#rrggbb". */
export type ColorField = Base & { type: "color" };
/** One of the parts of a page that can be shown, hidden and moved. */
export type BlockOption = { value: string; label: string; help?: string; alwaysShown?: boolean };
/** The parts of a page, in order: each can be shown or hidden, and given a menu link. */
export type BlocksField = Base & { type: "blocks"; blocks: readonly BlockOption[]; menuMax: number };
export type Block = { key: string; show: boolean; menu: string };
/** A short list of one-line texts, such as a service's bullet points. */
export type StringsField = Base & { type: "strings"; itemLabel: string; max: number; minItems: number; maxItems: number };
/** A list of items that each have their own fields, such as services or FAQs. */
export type ListField = Base & {
  type: "list";
  itemLabel: string;
  fields: Field[];
  minItems: number;
  maxItems: number;
  /** The owner can edit the items but not add, remove or reorder them. */
  fixed?: boolean;
  /** The item field shown as each item's heading, such as a service's name. */
  titleField?: string;
  /** Lays each item out on one line, for items with only a couple of short fields. */
  compact?: boolean;
  /** The item field holding the page address, to link each saved item to its page. */
  pageField?: string;
};
/** Fields shown together under a heading and saved as one object. */
export type GroupField = Base & { type: "group"; fields: Field[] };

export type Field =
  | TextField
  | TextareaField
  | SelectField
  | DaysField
  | ImageField
  | ToggleField
  | ColorField
  | BlocksField
  | StringsField
  | ListField
  | GroupField;

export type Photo = { src: string; alt: string };

/** Error messages keyed by the field's path, such as "items.2.title". */
export type FieldErrors = Record<string, string>;

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Day = (typeof DAYS)[number];

// Photos are either files in /public or ones uploaded to Vercel Blob. Anything
// else is refused, because next/image would refuse to show it anyway.
const blobPhoto = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/photos\/[\w.-]+$/i;
const localPhoto = /^\/[\w-]+(\/[\w-]+)*\.(jpe?g|png|webp)$/i;

export function isAllowedPhotoSrc(src: string) {
  return blobPhoto.test(src) || localPhoto.test(src);
}

export function isBlobPhoto(src: string) {
  return blobPhoto.test(src);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const hexColour = /^#[0-9a-f]{6}$/;

/** "Road Accident Fund claims" → "road-accident-fund-claims", for a page's address. */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** One line of text: line breaks and repeated spaces become single spaces. */
function oneLine(value: unknown) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

/** Several lines of text: keeps line breaks and single blank lines between paragraphs. */
function multiLine(value: unknown) {
  return typeof value === "string"
    ? value
        .replace(/\r\n?/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : "";
}

const digits = (s: string) => (s.match(/\d/g) ?? []).length;

function formatError(format: TextField["format"], s: string): string | null {
  switch (format) {
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? null : "Enter an email address, like info@example.co.za.";
    case "phone":
      return /^\+?[\d\s()-]+$/.test(s) && digits(s) >= 9 && digits(s) <= 15
        ? null
        : "Enter a phone number, like 018 384 0642.";
    case "url":
      try {
        const url = new URL(s);
        return url.protocol === "https:" ? null : "Enter the full web address, starting with https://";
      } catch {
        return "Enter the full web address, starting with https://";
      }
    case "time":
      return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? null : "Enter a time, like 08:30.";
    case "postcode":
      return /^\d{4}$/.test(s) ? null : "Enter the 4-digit postal code.";
    case "slug":
      return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
        ? null
        : "Use only small letters, numbers and dashes, like road-accident-claims.";
    default:
      return null;
  }
}

function tooLong(max: number) {
  return `Keep this to ${max} characters or fewer.`;
}

/**
 * Checks and tidies what the editor sent. Returns the cleaned value; problems
 * are added to `errors` under each field's path.
 */
export function validateFields(fields: Field[], input: unknown, errors: FieldErrors, path = "") {
  const source = isRecord(input) ? input : {};
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    out[field.name] = validateField(field, source[field.name], errors, path ? `${path}.${field.name}` : field.name);
  }
  return out;
}

function validateField(field: Field, value: unknown, errors: FieldErrors, path: string): unknown {
  switch (field.type) {
    case "text":
    case "textarea": {
      const s = field.type === "text" ? oneLine(value) : multiLine(value);
      if (!s) {
        if (field.required !== false) errors[path] = "This can't be empty.";
      } else if (s.length > field.max) {
        errors[path] = tooLong(field.max);
      } else if (field.type === "text") {
        const problem = formatError(field.format, s);
        if (problem) errors[path] = problem;
      }
      return s;
    }
    case "select": {
      const s = oneLine(value);
      if (!field.options.some((o) => o.value === s)) errors[path] = "Choose one of the options.";
      return s;
    }
    case "days": {
      const chosen = Array.isArray(value) ? value : [];
      const days = DAYS.filter((d) => chosen.includes(d));
      if (days.length === 0) errors[path] = "Choose at least one day.";
      return days;
    }
    case "image": {
      const photo = isRecord(value) ? value : {};
      const src = typeof photo.src === "string" ? photo.src : "";
      const alt = oneLine(photo.alt);
      if (!src && field.required === false) return { src: "", alt: "" };
      if (!src) errors[path] = "Choose a photo.";
      else if (!isAllowedPhotoSrc(src)) errors[path] = "Choose the photo again.";
      if (!alt) errors[`${path}.alt`] = "Describe the photo in a few words.";
      else if (alt.length > 200) errors[`${path}.alt`] = tooLong(200);
      return { src, alt };
    }
    case "toggle":
      return value === true;
    case "color": {
      const s = oneLine(value).toLowerCase();
      if (!hexColour.test(s)) errors[path] = "Choose a colour, or type one like #0f1b2d.";
      return s;
    }
    case "blocks": {
      const out: Block[] = [];
      for (const item of Array.isArray(value) ? value : []) {
        const record = isRecord(item) ? item : {};
        const block = field.blocks.find((b) => b.value === record.key);
        if (!block || out.some((b) => b.key === block.value)) continue;
        const menu = oneLine(record.menu);
        if (menu.length > field.menuMax) errors[`${path}.${out.length}.menu`] = tooLong(field.menuMax);
        out.push({ key: block.value, show: block.alwaysShown ? true : record.show === true, menu });
      }
      if (out.length !== field.blocks.length) errors[path] = "The list of sections is incomplete. Reload the page and try again.";
      return out;
    }
    case "strings": {
      const items = Array.isArray(value) ? value.map(oneLine) : [];
      items.forEach((s, i) => {
        if (s.length > field.max) errors[`${path}.${i}`] = tooLong(field.max);
      });
      const kept = items.filter(Boolean);
      if (kept.length < field.minItems) errors[path] = `Add at least ${field.minItems}.`;
      if (kept.length > field.maxItems) errors[path] = `Use ${field.maxItems} at most.`;
      return kept;
    }
    case "list": {
      const items = Array.isArray(value) ? value : [];
      if (items.length < field.minItems) errors[path] = `Add at least ${field.minItems}.`;
      if (items.length > field.maxItems) errors[path] = `Use ${field.maxItems} at most.`;
      return items.map((item, i) => validateFields(field.fields, item, errors, `${path}.${i}`));
    }
    case "group":
      return validateFields(field.fields, value, errors, path);
  }
}

/**
 * Reads saved content leniently: anything missing or the wrong shape falls
 * back to `fallback`. This keeps the site working if a field is added later
 * or a saved value is somehow damaged.
 */
export function coerceFields<T>(fields: Field[], input: unknown, fallback: T): T {
  const source = isRecord(input) ? input : {};
  const base = fallback as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of fields) out[field.name] = coerceField(field, source[field.name], base[field.name]);
  return out as T;
}

function coerceField(field: Field, value: unknown, fallback: unknown): unknown {
  switch (field.type) {
    case "text":
    case "textarea":
      return typeof value === "string" ? value : fallback;
    case "select":
      return field.options.some((o) => o.value === value) ? value : fallback;
    case "days":
      return Array.isArray(value) && value.length > 0 && value.every((d) => DAYS.includes(d)) ? value : fallback;
    case "image":
      if (!isRecord(value) || typeof value.src !== "string" || typeof value.alt !== "string") return fallback;
      if (!value.src && field.required === false) return { src: "", alt: "" };
      return isAllowedPhotoSrc(value.src) ? { src: value.src, alt: value.alt } : fallback;
    case "toggle":
      return typeof value === "boolean" ? value : fallback;
    case "color":
      return typeof value === "string" && hexColour.test(value) ? value : fallback;
    case "blocks":
      return Array.isArray(value) ? coerceBlocks(field, value, fallback) : fallback;
    case "strings":
      return Array.isArray(value) && value.every((s) => typeof s === "string") ? value : fallback;
    case "list":
      return Array.isArray(value)
        ? value.map((item) => coerceFields(field.fields, item, emptyItem(field.fields)))
        : fallback;
    case "group":
      return coerceFields(field.fields, value, fallback ?? emptyItem(field.fields));
  }
}

/**
 * Reads a saved order of blocks. Blocks added to the website after it was
 * saved are slotted in where the original order puts them.
 */
function coerceBlocks(field: BlocksField, value: unknown[], fallback: unknown): Block[] {
  const out: Block[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const block = field.blocks.find((b) => b.value === item.key);
    if (!block || out.some((b) => b.key === block.value)) continue;
    out.push({
      key: block.value,
      show: block.alwaysShown ? true : item.show === true,
      menu: typeof item.menu === "string" ? item.menu : "",
    });
  }
  const original = (Array.isArray(fallback) ? fallback : []) as Block[];
  original.forEach((block, i) => {
    if (out.some((b) => b.key === block.key)) return;
    const before = original.slice(0, i).findLast((b) => out.some((o) => o.key === b.key));
    out.splice(before ? out.findIndex((o) => o.key === before.key) + 1 : 0, 0, block);
  });
  return out;
}

/** The value a new, blank field starts with, such as a newly added FAQ. */
export function emptyValue(field: Field): unknown {
  switch (field.type) {
    case "text":
    case "textarea":
      return "";
    case "select":
      return field.options[0]?.value ?? "";
    case "days":
    case "strings":
    case "list":
      return [];
    case "image":
      return { src: "", alt: "" };
    case "toggle":
      return false;
    case "color":
      return "#000000";
    case "blocks":
      return field.blocks.map((b) => ({ key: b.value, show: true, menu: "" }));
    case "group":
      return emptyItem(field.fields);
  }
}

/** A blank object for a set of fields, such as a newly added list item. */
export function emptyItem(fields: Field[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.name, emptyValue(f)]));
}
