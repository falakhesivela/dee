// The website's colours. The owner picks two, a main colour (originally navy)
// and an accent colour (originally gold), and the other shades the design uses
// are worked out from them here. Text shades are adjusted until they are easy
// to read (WCAG AA, a contrast ratio of at least 4.5), and colours that can't
// be made readable are refused when the owner saves.

import type { FieldErrors } from "./fields";

export type ThemeColors = { main: string; accent: string };

export const originalColors: ThemeColors = { main: "#0f1b2d", accent: "#c89b4a" };

/** Every colour the website uses that depends on the owner's choice, by CSS variable name (--color-…). */
export type Palette = {
  navy: string;
  "navy-hover": string;
  "navy-deep": string;
  "navy-glow": string;
  "on-navy": string;
  "on-navy-muted": string;
  gold: string;
  "gold-hover": string;
  "gold-light": string;
  "gold-text": string;
  "gold-dash": string;
};

/** The shades as designed, in app/globals.css. Used as they are while the owner keeps the original colours. */
const originalPalette: Palette = {
  navy: "#0f1b2d",
  "navy-hover": "#1d3150",
  "navy-deep": "#0b1524",
  "navy-glow": "#2e486e",
  "on-navy": "#d5dbe4",
  "on-navy-muted": "#b9c1cd",
  gold: "#c89b4a",
  "gold-hover": "#d9b36a",
  "gold-light": "#e2c17e",
  "gold-text": "#82601f",
  "gold-dash": "#d9c08e",
};

const WHITE = "#ffffff";
const BLACK = "#000000";
/** The light background of alternate sections (--color-cream). */
const CREAM = "#f7f5f0";
const READABLE = 4.5;

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(rgb: Rgb) {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

/** `amount` of the way from colour a to colour b. */
function mix(a: string, b: string, amount: number) {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * amount) as Rgb);
}

function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio between two colours, from 1 (none) to 21 (black on white). */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Moves `from` towards `to` from `start` until `ok` passes, or all the way. */
function shiftUntil(from: string, to: string, start: number, ok: (colour: string) => boolean) {
  for (let amount = start; amount < 1; amount += 0.02) {
    const colour = mix(from, to, amount);
    if (ok(colour)) return colour;
  }
  return to;
}

export function palette({ main, accent }: ThemeColors): Palette {
  const sameMain = main === originalColors.main;
  const sameAccent = accent === originalColors.accent;
  const readableOn = (background: string) => (colour: string) => contrast(colour, background) >= READABLE;

  const goldLight =
    sameAccent && contrast(originalPalette["gold-light"], main) >= READABLE
      ? originalPalette["gold-light"]
      : shiftUntil(accent, WHITE, 0.35, readableOn(main));

  return {
    ...(sameMain
      ? {
          navy: originalPalette.navy,
          "navy-hover": originalPalette["navy-hover"],
          "navy-deep": originalPalette["navy-deep"],
          "navy-glow": originalPalette["navy-glow"],
          "on-navy": originalPalette["on-navy"],
          "on-navy-muted": originalPalette["on-navy-muted"],
        }
      : {
          navy: main,
          // A lighter shade for buttons under the pointer, still dark enough for white text.
          "navy-hover": [0.12, 0.08, 0.04, 0].map((n) => mix(main, WHITE, n)).find(readableOn(WHITE)) ?? main,
          "navy-deep": mix(main, BLACK, 0.25),
          "navy-glow": mix(main, WHITE, 0.2),
          "on-navy": shiftUntil(main, WHITE, 0.82, readableOn(main)),
          "on-navy-muted": shiftUntil(main, WHITE, 0.68, readableOn(main)),
        }),
    ...(sameAccent
      ? {
          gold: originalPalette.gold,
          "gold-hover": originalPalette["gold-hover"],
          "gold-text": originalPalette["gold-text"],
          "gold-dash": originalPalette["gold-dash"],
        }
      : {
          gold: accent,
          "gold-hover": mix(accent, WHITE, 0.2),
          // Small gold headings and links on white and cream backgrounds.
          "gold-text": shiftUntil(accent, BLACK, 0, readableOn(CREAM)),
          "gold-dash": mix(accent, WHITE, 0.45),
        }),
    "gold-light": goldLight,
  };
}

/** The CSS that changes the website's colours, or "" while they are the original ones. */
export function themeCss(colors: ThemeColors) {
  const chosen = palette(colors);
  const changed = (Object.keys(chosen) as (keyof Palette)[]).filter((k) => chosen[k] !== originalPalette[k]);
  if (changed.length === 0) return "";
  return `:root{${changed.map((k) => `--color-${k}:${chosen[k]};`).join("")}}`;
}

/** Problems with a choice of colours, keyed by field name. */
export function colourProblems({ main, accent }: ThemeColors): FieldErrors {
  const errors: FieldErrors = {};
  if (contrast(main, WHITE) < READABLE || contrast(main, CREAM) < READABLE) {
    errors.main =
      "This colour is too light: headings in it, and white text on it, would be hard to read. Choose a darker colour.";
  }
  if (contrast(accent, WHITE) < 1.8) {
    errors.accent = "This colour is too pale to show up against white. Choose a stronger colour.";
  } else if (!errors.main && contrast(main, accent) < READABLE) {
    errors.accent =
      "Text in your main colour would be hard to read on this colour, for example on the gold buttons. Choose a lighter or brighter accent colour.";
  }
  return errors;
}
