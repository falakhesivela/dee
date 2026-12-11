// Turns the sections the owner edits into what the pages need, working out
// the links and repeated forms (phone link, full address, opening hours text)
// so the owner only types each fact once.

import { coerceFields, DAYS, type Day } from "./fields";
import { sections, type SectionKey, type Sections } from "./sections";

export type SocialIcon = "instagram" | "facebook";

export type SiteContent = Omit<Sections, "contact"> & {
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
  socials: { label: string; href: string; icon: SocialIcon }[];
  /** Choices for "What do you need help with?" on the contact form. The server only accepts these. */
  enquiryAreas: string[];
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
  return {
    contact: coerceFields(sections.contact.fields, saved.contact, sections.contact.defaults),
    services: coerceFields(sections.services.fields, saved.services, sections.services.defaults),
    faqs: coerceFields(sections.faqs.fields, saved.faqs, sections.faqs.defaults),
    steps: coerceFields(sections.steps.fields, saved.steps, sections.steps.defaults),
    text: coerceFields(sections.text.fields, saved.text, sections.text.defaults),
  };
}

export function buildContent(saved: Partial<Record<SectionKey, unknown>>): SiteContent {
  const { contact: c, ...rest } = readSections(saved);
  const { street, area, town, postalCode, province } = c.address;
  const addressLine2 = [area, town, postalCode].filter(Boolean).join(", ");
  const address = `${street}, ${addressLine2}`;

  const socials: SiteContent["socials"] = [];
  if (c.social.instagram) socials.push({ label: "Instagram", href: c.social.instagram, icon: "instagram" });
  if (c.social.facebook) socials.push({ label: "Facebook", href: c.social.facebook, icon: "facebook" });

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
  };
}
