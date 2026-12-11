"use client";

import { ServiceGlyph } from "@/components/icons";
import { btnGold, btnNavy, DiamondRule, Eyebrow, ringCircle } from "@/components/ui";
import { colourProblems, palette, type ThemeColors } from "@/lib/content/theme";
import { card, fieldHelp, noticeError } from "./ui";

// A small mock-up of the website in the colours being chosen. It uses the
// website's own styles, with the colour variables swapped for this box only.

const hexColour = /^#[0-9a-f]{6}$/i;

export function ThemePreview({ colors }: { colors: ThemeColors }) {
  if (!hexColour.test(colors.main) || !hexColour.test(colors.accent)) return null;
  const chosen = { main: colors.main.toLowerCase(), accent: colors.accent.toLowerCase() };
  const shades = palette(chosen);
  const problems = Object.values(colourProblems(chosen));
  const style = Object.fromEntries(
    Object.entries(shades).map(([name, value]) => [`--color-${name}`, value]),
  ) as React.CSSProperties;

  return (
    <section aria-labelledby="preview-heading" className={`${card} flex flex-col gap-4 p-5 sm:p-6`}>
      <div className="flex flex-col gap-1">
        <h2 id="preview-heading" className="m-0 font-display text-[22px] font-normal text-navy">
          Preview
        </h2>
        <p className={fieldHelp}>How parts of the website will look. Nothing changes on the website until you save.</p>
      </div>
      {problems.length > 0 && (
        <div className={noticeError} role="status">
          {problems.map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
        </div>
      )}
      <div style={style} aria-hidden="true" className="overflow-hidden rounded-[3px] border border-card-line">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-strong bg-white px-5 py-4">
          <span className="flex flex-col gap-0.5">
            <span className="font-display text-xl leading-none tracking-[0.08em] text-navy">DB TSAMAESI</span>
            <span className="font-display-sc text-[11px] tracking-[0.16em] text-gold-text">Attorneys Incorporated</span>
          </span>
          <span className={`${btnNavy} min-h-10 px-4 text-sm`}>Book a Consultation</span>
        </div>
        <div className="flex flex-col gap-3.5 border-b-4 border-gold bg-navy px-5 py-7">
          <span className="font-display-sc text-[15px] tracking-[0.14em] text-gold-light">Attorneys in Mahikeng</span>
          <span className="font-display text-[30px] leading-tight text-white">Upholding the law.</span>
          <DiamondRule width={60} />
          <span className="text-[15px] leading-[1.6] text-on-navy">
            Expert legal solutions with integrity and a client-centred approach.
          </span>
          <span>
            <span className={`${btnGold} min-h-10 px-5 text-sm`}>Our Services</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5 bg-cream px-5 py-6">
          <span className={`${ringCircle} size-14`}>
            <ServiceGlyph icon="gavel" size={24} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Eyebrow>About the Firm</Eyebrow>
            <span className="font-display text-[24px] leading-tight text-navy">Legal help that puts you first</span>
            <span className="text-[15px]">
              Body text, with a <span className="font-semibold text-gold-text underline">link</span> in it.
            </span>
          </span>
        </div>
        <div className="bg-gold px-5 py-2.5 text-center font-display-sc text-sm tracking-[0.3em] text-navy">
          Experience | Integrity | Excellence
        </div>
      </div>
    </section>
  );
}
