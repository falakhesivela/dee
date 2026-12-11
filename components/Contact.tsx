import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import type { SiteContent } from "@/lib/content/build";
import { firm } from "@/lib/site";
import { ContactForm } from "./ContactForm";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { BrandName, Eyebrow, placeClass, SocialLinks, ringCircle, sectionTitle, type Place } from "./ui";

function ContactRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-[18px]">
      <span className={`${ringCircle} size-14`}>{icon}</span>
      <div className="flex flex-col gap-0.5">
        <span className="text-sm text-muted">{label}</span>
        {children}
      </div>
    </div>
  );
}

export function Contact({ content, place }: { content: SiteContent; place: Place }) {
  const { contact, socials, text, enquiryAreas } = content;
  const value = "text-[17px] font-bold text-navy no-underline";
  return (
    <section id="contact" className={placeClass(place)}>
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-wrap gap-x-[72px] gap-y-14 py-[clamp(72px,9vw,120px)]">
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-6">
          <Eyebrow>{text.contact.eyebrow}</Eyebrow>
          <h2 className={sectionTitle}>{text.contact.title}</h2>
          <p className="m-0 max-w-[460px] text-[17px] leading-[1.7]">{text.contact.intro}</p>
          <div className="flex flex-col gap-[22px] pt-2">
            <ContactRow icon={<PhoneIcon size={22} />} label="Telephone">
              <a href={contact.phoneHref} className="text-xl font-bold text-navy no-underline">
                {contact.phone}
              </a>
            </ContactRow>
            <ContactRow icon={<MailIcon size={22} />} label="Email">
              <a href={`mailto:${contact.email}`} className={value}>
                {contact.email}
              </a>
            </ContactRow>
            <ContactRow icon={<PinIcon size={22} />} label="Office">
              <span className={value}>{contact.address}</span>
              <a href={contact.mapsHref} target="_blank" rel="noopener noreferrer" className="text-[14.5px] font-semibold">
                Get directions
              </a>
            </ContactRow>
            <ContactRow icon={<ClockIcon size={22} />} label="Office hours">
              <span className={value}>{contact.hours}</span>
            </ContactRow>
          </div>
          {socials.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-line pt-6">
              <span className="text-sm text-muted">Follow us</span>
              <SocialLinks socials={socials} />
            </div>
          )}
        </div>

        <ContactForm
          areas={enquiryAreas}
          title={text.contact.formTitle}
          send={text.buttons.send}
          onCream={place.tone === "cream"}
        />
      </div>
    </section>
  );
}

// The year is saved into the static page, which Next.js rebuilds in the
// background once a day, so it changes over by itself just after New Year.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function Footer({ content }: { content: SiteContent }) {
  const { contact, socials, services, text, pages, home } = content;
  const showServices = home.includes("services");
  const link = "text-on-navy-muted no-underline hover:text-gold-light";
  const heading = "font-display-sc text-[17px] tracking-[0.06em] text-white";
  return (
    <footer className="bg-navy-deep text-[15px] text-on-navy-muted">
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-col gap-12 pt-16 pb-7">
        <div className="flex flex-wrap justify-between gap-x-14 gap-y-10">
          <div className="flex max-w-[360px] flex-[1_1_280px] flex-col gap-[18px]">
            <div className="flex items-center gap-3.5">
              <Image src="/logo.png" alt="" width={564} height={550} className="block h-auto w-[54px]" />
              <BrandName size="footer" />
            </div>
            <p className="m-0 leading-[1.65]">{text.footer.blurb}</p>
            <SocialLinks socials={socials} />
          </div>
          <div className="flex flex-col gap-[11px]">
            <span className={heading}>{text.footer.servicesHeading}</span>
            {services.items.map((s) =>
              showServices ? (
                <Link key={s.title} href="/#services" className={link}>
                  {s.title}
                </Link>
              ) : (
                <span key={s.title}>{s.title}</span>
              ),
            )}
          </div>
          <div className="flex flex-col gap-[11px]">
            <span className={heading}>{text.footer.contactHeading}</span>
            <a href={contact.phoneHref} className={link}>
              {contact.phone}
            </a>
            <a href={`mailto:${contact.email}`} className={link}>
              {contact.email}
            </a>
            <span>
              {contact.addressLine1}
              <br />
              {contact.addressLine2}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-gold/30 pt-[22px] text-[13.5px]">
          <span>
            © <CurrentYear /> {firm.name}. All rights reserved.
          </span>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {pages.map((p) => (
              <Link key={p.slug} href={`/${p.slug}`} className={link}>
                {p.menuLabel || p.title}
              </Link>
            ))}
            <Link href="/privacy" className={link}>
              Privacy Notice
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-[22px] bottom-[22px] z-40 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-navy pr-5 pl-4 text-[15px] font-bold text-white no-underline shadow-[0_10px_26px_-12px_color-mix(in_srgb,var(--color-navy-deep)_55%,transparent),inset_0_0_0_2px_var(--color-gold)] transition duration-200 hover:-translate-y-0.5 hover:text-white hover:shadow-[0_16px_30px_-12px_color-mix(in_srgb,var(--color-navy-deep)_55%,transparent),inset_0_0_0_2px_var(--color-gold)]"
    >
      <WhatsAppIcon className="text-gold-light" />
      {label}
    </a>
  );
}
