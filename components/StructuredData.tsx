import type { SiteContent } from "@/lib/content/build";
import { firm, siteUrl } from "@/lib/site";

// Schema.org data that tells search engines who the firm is, where it is,
// when it is open and what it does. Built from the same content as the page,
// so it never drifts from what visitors see. Check it at
// https://search.google.com/test/rich-results

const firmId = `${siteUrl}/#firm`;
const websiteId = `${siteUrl}/#website`;

export function StructuredData({ content }: { content: SiteContent }) {
  const { contact, faqs, services, socials, team, home } = content;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${siteUrl}/`,
      name: firm.shortName,
      alternateName: firm.name,
      inLanguage: "en-ZA",
      publisher: { "@id": firmId },
    },
    {
      "@type": "LegalService",
      "@id": firmId,
      name: firm.name,
      alternateName: firm.shortName,
      url: `${siteUrl}/`,
      logo: `${siteUrl}/logo.png`,
      image: `${siteUrl}/opengraph-image`,
      telephone: contact.phoneHref.replace("tel:", ""),
      email: contact.email,
      address: { "@type": "PostalAddress", ...contact.postal },
      hasMap: contact.mapsHref,
      areaServed: { "@type": "City", name: contact.postal.addressLocality },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: contact.openingHours.days,
        opens: contact.openingHours.opens,
        closes: contact.openingHours.closes,
      },
      sameAs: socials.map((s) => s.href),
      ...(home.includes("team") && {
        employee: team.members.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role })),
      }),
      knowsAbout: services.items.map((s) => s.title),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Legal services",
        itemListElement: services.items.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.body },
        })),
      },
    },
  ];
  // Only describe the FAQs while the owner shows them on the page.
  if (home.includes("faq")) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${siteUrl}/#faq`,
      mainEntity: faqs.items.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
