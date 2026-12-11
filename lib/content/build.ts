// Turns the sections the owner edits into what the pages need, working out
// the links and repeated forms (phone link, full address, opening hours text,
// menu) so the owner only types each fact once.

import { coerceFields, DAYS, type Day } from "./fields";
import {
  sectionKeys,
  sections,
  socialPlatforms,
  type ExtraPage,
  type HomeBlock,
  type SectionKey,
  type Sections,
  type SocialPlatform,
} from "./sections";
import { palette, themeCss, type Palette } from "./theme";

export type NavLink = { href: string; label: string };

export type SiteContent = Omit<Sections, "contact" | "layout" | "theme" | "pages"> & {
  contact: {
    phone: string;
    phoneHref: string;
    email: string;
    addressLine1: string;
    addressLine2: string;
    address: string;
    /** The address in the form search engines read. */
    postal: {
      streetAddress: string;
      addressLocality: string;
      addressRegion: string;
      postalCode: string;
      addressCountry: "ZA";
    };
    mapsHref: string;
    /** Null when the owner has left the WhatsApp number empty. */
    whatsappHref: string | null;
    hours: string;
    openingHours: { days: Day[]; opens: string; closes: string };
  };
  socials: { label: string; href: string; icon: SocialPlatform }[];
  /** Choices for "What do you need help with?" on the contact form. The server only accepts these. */
  enquiryAreas: string[];
  /** The home page sections to show, in order, after the top section. */
  home: HomeBlock[];
  /** The links in the menu at the top of every page. */
  nav: NavLink[];
  pages: ExtraPage[];
  colors: Palette;
  /** CSS that applies the owner's colours, or "" for the original ones. */
  themeCss: string;
  /** The home page's description for search engines. */
  description: string;
};

/** Where each home page section starts, for menu links. */
export const blockAnchors: Record<HomeBlock, string> = {
  about: "about",
  team: "team",
  services: "services",
  commitment: "commitment",
  steps: "how-it-works",
  faq: "faq",
  contact: "contact",
};

/** "018 384 0642" → "+27183840642". Numbers starting with + or 27 are kept as they are. */
export function internationalNumber(phone: string) {
  const plus = phone.trim().startsWith("+");
  const digits = phone.replace(/\D/g, "");
  if (plus) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+27${digits.slice(1)}`;
  return `+${digits}`;
}

/** ["Monday", …, "Friday"] → "Monday to Friday"; ["Monday", "Wednesday"] → "Monday and Wednesday". */
export function describeDays(days: Day[]) {
  const sorted = DAYS.filter((d) => days.includes(d));
  const index = sorted.map((d) => DAYS.indexOf(d));
  const consecutive = index.every((n, i) => i === 0 || n === index[i - 1] + 1);
  if (sorted.length > 2 && consecutive) return `${sorted[0]} to ${sorted[sorted.length - 1]}`;
  if (sorted.length <= 1) return sorted[0] ?? "";
  return `${sorted.slice(0, -1).join(", ")} and ${sorted[sorted.length - 1]}`;
}

/** Fills each section from what's saved, falling back to the original content. */
export function readSections(saved: Partial<Record<SectionKey, unknown>>): Sections {
  const read = <K extends SectionKey>(key: K): Sections[K] => {
    const def = sections[key];
    const value = def.migrate ? def.migrate(saved[key]) : saved[key];
    return coerceFields(def.fields, value, def.defaults as Sections[K]);
  };
  return Object.fromEntries(sectionKeys.map((key) => [key, read(key)])) as Sections;
}

export function buildContent(saved: Partial<Record<SectionKey, unknown>>): SiteContent {
  const { contact: c, layout, theme, pages, ...rest } = readSections(saved);
  const { street, area, town, postalCode, province } = c.address;
  const addressLine2 = [area, town, postalCode].filter(Boolean).join(", ");
  const address = `${street}, ${addressLine2}`;

  const socials = c.socials.map((s) => ({
    label: socialPlatforms.find((p) => p.value === s.platform)?.label.replace(/ \(.*\)$/, "") ?? s.platform,
    href: s.url,
    icon: s.platform,
  }));

  // A team section without anyone in it isn't shown, even if it's switched on.
  const shown = layout.blocks.filter((b) => b.show && (b.key !== "team" || rest.team.members.length > 0));
  const nav: NavLink[] = [
    ...(layout.homeLabel ? [{ href: "/#top", label: layout.homeLabel }] : []),
    ...shown.filter((b) => b.menu).map((b) => ({ href: `/#${blockAnchors[b.key]}`, label: b.menu })),
    ...pages.items.filter((p) => p.inMenu).map((p) => ({ href: `/${p.slug}`, label: p.menuLabel || p.title })),
  ];

  const description =
    rest.text.seo.description ||
    `${rest.text.hero.tagline}, for civil and criminal litigation, Road Accident Fund claims, deceased estates, labour disputes and business law. Call ${c.phone}.`;

  return {
    ...rest,
    contact: {
      phone: c.phone,
      phoneHref: `tel:${internationalNumber(c.phone)}`,
      email: c.email,
      addressLine1: street,
      addressLine2,
      address,
      postal: {
        streetAddress: [street, area].filter(Boolean).join(", "),
        addressLocality: town,
        addressRegion: province,
        postalCode,
        addressCountry: "ZA",
      },
      mapsHref: `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: address })}`,
      whatsappHref: c.whatsapp ? `https://wa.me/${internationalNumber(c.whatsapp).slice(1)}` : null,
      hours: `${describeDays(c.hours.days)}, ${c.hours.opens} – ${c.hours.closes}`,
      openingHours: c.hours,
    },
    socials,
    enquiryAreas: [...rest.services.items.map((s) => s.title), "Other / not sure"],
    home: shown.map((b) => b.key),
    nav,
    pages: pages.items,
    colors: palette(theme),
    themeCss: themeCss(theme),
    description,
  };
}
