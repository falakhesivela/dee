import type { Metadata } from "next";
import { Footer, WhatsAppButton } from "@/components/Contact";
import { Header, TopBar } from "@/components/Header";
import { getContent } from "@/lib/content";
import { firm } from "@/lib/site";

// The public website's header, footer and search engine details. The content
// comes from the admin area and is cached, so these pages are still static.

export async function generateMetadata(): Promise<Metadata> {
  const { contact, text } = await getContent();
  const title = `${firm.shortName} | Law Firm in ${contact.postal.addressLocality}, ${contact.postal.addressRegion}`;
  const description = `${text.hero.tagline}, for civil and criminal litigation, Road Accident Fund claims, deceased estates, labour disputes and business law. Call ${contact.phone}.`;
  return {
    title: {
      default: title,
      template: `%s | ${firm.shortName}`,
    },
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_ZA",
      url: "/",
      siteName: firm.name,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getContent();
  return (
    <>
      <TopBar contact={content.contact} socials={content.socials} />
      <Header phone={content.contact.phone} phoneHref={content.contact.phoneHref} />
      {children}
      <Footer content={content} />
      {content.contact.whatsappHref && <WhatsAppButton href={content.contact.whatsappHref} />}
    </>
  );
}
