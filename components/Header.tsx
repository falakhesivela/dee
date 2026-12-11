"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { NavLink, SiteContent } from "@/lib/content/build";
import { MailIcon, PhoneIcon, PinIcon } from "./icons";
import { BrandName, SocialLinks, btnNavy } from "./ui";

export function TopBar({ contact, socials }: { contact: SiteContent["contact"]; socials: SiteContent["socials"] }) {
  const link = "inline-flex items-center gap-2 text-on-navy no-underline hover:text-gold-light";
  return (
    <div className="bg-navy-deep text-[13.5px] text-on-navy">
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-7 gap-y-1.5 py-[9px]">
        <div className="flex flex-wrap gap-x-7 gap-y-1.5">
          <a className={link} href={contact.phoneHref}>
            <PhoneIcon size={14} className="text-gold" />
            {contact.phone}
          </a>
          <a className={link} href={`mailto:${contact.email}`}>
            <MailIcon size={14} className="text-gold" />
            {contact.email}
          </a>
        </div>
        <div className="hidden items-center gap-x-7 sm:flex">
          <span className="hidden items-center gap-2 sm:inline-flex">
            <PinIcon size={14} className="text-gold" />
            {contact.address}
          </span>
          <SocialLinks socials={socials} variant="plain" />
        </div>
      </div>
    </div>
  );
}

// The menu's links show in a row on screens wide enough for them, and behind
// a menu button on narrower ones. The owner can add links and change their
// wording, so the width they need is estimated from the wording (measured
// from the site's fonts), and the row waits for a wider screen if needed.
// Tailwind only includes classes written out in full, hence the list.
const breakpoints = [
  { min: 981, row: "min-[981px]:flex", button: "min-[981px]:hidden" },
  { min: 1080, row: "min-[1080px]:flex", button: "min-[1080px]:hidden" },
  { min: 1180, row: "min-[1180px]:flex", button: "min-[1180px]:hidden" },
  { min: 1280, row: "min-[1280px]:flex", button: "min-[1280px]:hidden" },
];

/** Width of the page's content at a screen width: at most 1240px, less the side padding (px-gutter). */
function contentWidth(screen: number) {
  return Math.min(screen, 1240) - 2 * Math.min(64, Math.max(20, screen * 0.05));
}

function menuFits(links: NavLink[], book: string) {
  const logo = 284; // the logo and firm name, and the gap after them
  const link = (label: string) => label.length * 7.2 + 12 + 34; // 15px semibold text, and the gap after it
  const button = book.length * 8.2 + 40; // 14.5px bold text, and the button's padding
  const needed = logo + links.reduce((sum, l) => sum + link(l.label), 0) + button;
  return breakpoints.find((b) => contentWidth(b.min) >= needed) ?? { row: "", button: "" };
}

export function Header({
  phone,
  phoneHref,
  links,
  book,
}: {
  phone: string;
  phoneHref: string;
  links: NavLink[];
  book: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const fit = menuFits(links, book);

  return (
    <header className="sticky top-0 z-30 border-b border-line-strong bg-white shadow-[0_6px_20px_-16px_color-mix(in_srgb,var(--color-navy)_40%,transparent)]">
      <nav aria-label="Main" className="px-gutter mx-auto flex max-w-[1240px] items-center justify-between gap-6 py-3.5">
        <Link href="/#top" className="flex items-center gap-3.5 no-underline" onClick={close}>
          <span className="inline-flex size-[58px] flex-none items-center justify-center rounded-full bg-navy shadow-[inset_0_0_0_2px_var(--color-gold)]">
            <Image src="/logo.png" alt="" width={564} height={550} priority className="block h-auto w-9" />
          </span>
          <BrandName />
        </Link>

        <div className={`hidden items-center gap-[34px] text-[15px] font-semibold ${fit.row}`}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="border-b-2 border-transparent py-1.5 whitespace-nowrap text-navy no-underline transition-colors duration-200 hover:border-gold hover:text-gold-text"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/#contact" className={`${btnNavy} min-h-[46px] px-[22px] text-[14.5px] whitespace-nowrap`}>
            {book}
          </Link>
        </div>

        <button
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
          className={`inline-flex size-[46px] cursor-pointer items-center justify-center rounded-[3px] border-0 bg-navy text-white ${fit.button}`}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d={open ? "M5 5l10 10M15 5L5 15" : "M3 5.5h14M3 10h14M3 14.5h14"}
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </button>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className={`px-gutter flex flex-col border-t border-line-strong bg-white pt-1 pb-[22px] ${fit.button}`}
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={close}
              className="border-b border-line py-[15px] font-bold text-navy no-underline hover:text-gold-text"
            >
              {l.label}
            </Link>
          ))}
          <a href={phoneHref} className={`${btnNavy} mt-[18px] min-h-[50px]`}>
            Call {phone}
          </a>
        </div>
      )}
    </header>
  );
}
