// Fixed details of the site. Everything the owner can change (contact details,
// services, FAQs, page text) is edited in the admin area at /admin; its
// original wording is in lib/content/sections.ts.

// The live address. The bare domain redirects here, so this is the canonical
// URL used for metadata, the sitemap and structured data.
export const siteUrl = "https://www.tsamaesiinc.co.za";

export const firm = {
  name: "DB Tsamaesi Attorneys Incorporated",
  shortName: "DB Tsamaesi Attorneys",
};

// Links start with "/" so they also work from other pages, such as /privacy.
export const navLinks = [
  { href: "/#top", label: "Home" },
  { href: "/#about", label: "About Us" },
  { href: "/#services", label: "Our Services" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
];
