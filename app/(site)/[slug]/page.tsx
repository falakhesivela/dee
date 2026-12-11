import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhoneIcon } from "@/components/icons";
import { PageBody } from "@/components/PageBody";
import { btnGold, DiamondRule, Eyebrow, sectionTitle } from "@/components/ui";
import { getContent } from "@/lib/content";
import { firm } from "@/lib/site";

// The pages the owner adds under "Extra pages" in the admin. Each is built
// once and kept, like the home page, and rebuilt after the owner saves a
// change. A page added after the site was deployed is built on its first
// visit; "navigation" makes that visit wait for the finished page, so an
// address that isn't a page gets a proper "not found" response.
export const ensureStatic = "navigation";

// "__none__" can never be a page's address (they only use a-z, 0-9 and
// dashes). Next.js needs at least one address to check the page with.
export async function generateStaticParams() {
  const { pages } = await getContent();
  return pages.length > 0 ? pages.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

async function findPage(params: PageProps<"/[slug]">["params"]) {
  const { slug } = await params;
  const content = await getContent();
  return { page: content.pages.find((p) => p.slug === slug), content };
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { page } = await findPage(params);
  if (!page) return { title: "Page not found" };
  const description = page.description || page.intro.replace(/\s+/g, " ") || undefined;
  const url = `/${page.slug}`;
  const title = `${page.title} | ${firm.shortName}`;
  return {
    title: page.title,
    description,
    alternates: { canonical: url },
    // These replace the home page's versions rather than merging with them.
    openGraph: { type: "article", locale: "en_ZA", siteName: firm.name, url, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ExtraPage({ params }: PageProps<"/[slug]">) {
  const { page, content } = await findPage(params);
  if (!page) notFound();
  const { contact, text } = content;

  return (
    <main>
      <section className="border-b border-line bg-cream">
        <div className="px-gutter mx-auto flex max-w-[820px] flex-col gap-5 py-[clamp(56px,7vw,88px)]">
          {page.eyebrow && <Eyebrow>{page.eyebrow}</Eyebrow>}
          <h1 className={sectionTitle}>{page.title}</h1>
          {page.intro && <p className="m-0 text-[18px] leading-[1.7] whitespace-pre-line">{page.intro}</p>}
        </div>
      </section>

      <article className="px-gutter mx-auto flex max-w-[820px] flex-col gap-6 py-[clamp(56px,7vw,88px)]">
        {page.photo.src && (
          <Image
            src={page.photo.src}
            alt={page.photo.alt}
            width={1600}
            height={900}
            sizes="(max-width: 860px) 100vw, 820px"
            priority
            className="mb-4 block aspect-video w-full rounded-[3px] object-cover"
          />
        )}
        <PageBody body={page.body} />
      </article>

      <section className="border-t-4 border-gold bg-navy text-white">
        <div className="px-gutter mx-auto flex max-w-[820px] flex-col items-start gap-5 py-[clamp(56px,7vw,80px)]">
          <h2 className="m-0 font-display text-[clamp(28px,3vw,36px)] leading-[1.2] font-normal text-white">
            {text.contact.title}
          </h2>
          <DiamondRule />
          <p className="m-0 max-w-[600px] text-[17px] leading-[1.7] text-on-navy">{text.contact.intro}</p>
          <div className="flex flex-wrap gap-3.5 pt-1.5">
            <Link href="/#contact" className={`${btnGold} min-h-[52px] px-7`}>
              {text.buttons.book}
            </Link>
            <a
              href={contact.phoneHref}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-[3px] border border-white/55 px-6 font-bold text-white no-underline transition-colors duration-200 hover:bg-white hover:text-navy"
            >
              <PhoneIcon />
              {contact.phone}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
