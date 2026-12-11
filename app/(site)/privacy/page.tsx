import type { Metadata } from "next";
import { Eyebrow, sectionTitle } from "@/components/ui";
import { getContent } from "@/lib/content";
import { firm } from "@/lib/site";

// Change this whenever the notice changes.
const lastUpdated = "11 December 2026";

const title = "Privacy Notice";
const description = `How ${firm.name} collects, uses and protects your personal information, in line with POPIA.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  // These replace the home page's versions rather than merging with them.
  openGraph: {
    type: "website",
    locale: "en_ZA",
    siteName: firm.name,
    url: "/privacy",
    title: `${title} | ${firm.shortName}`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${firm.shortName}`,
    description,
  },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3.5">
      <h2 className="m-0 font-display text-[26px] leading-[1.25] font-normal text-navy">{title}</h2>
      {children}
    </section>
  );
}

export default async function PrivacyPage() {
  const { contact } = await getContent();
  const email = <a href={`mailto:${contact.email}`}>{contact.email}</a>;
  return (
    <main>
      <section className="border-b border-line bg-cream">
        <div className="px-gutter mx-auto flex max-w-[820px] flex-col gap-5 py-[clamp(56px,7vw,88px)]">
          <Eyebrow>Your Privacy</Eyebrow>
          <h1 className={sectionTitle}>{title}</h1>
          <p className="m-0 text-[17px] leading-[1.7]">
            This notice explains how {firm.name} collects, uses and protects your personal information when you contact
            us or use this website, in line with the Protection of Personal Information Act 4 of 2013 (POPIA).
          </p>
          <p className="m-0 text-sm text-muted">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <article className="px-gutter mx-auto flex max-w-[820px] flex-col gap-11 py-[clamp(56px,7vw,88px)] [&_li]:text-[17px] [&_li]:leading-[1.7] [&_li]:marker:text-gold [&_p]:m-0 [&_p]:text-[17px] [&_p]:leading-[1.75] [&_ul]:m-0 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
        <Section title="Who we are">
          <p>
            {firm.name} is the responsible party for the personal information described in this notice. You can contact
            us, including our Information Officer, at:
          </p>
          <p>
            {contact.address}
            <br />
            Phone: <a href={contact.phoneHref}>{contact.phone}</a>
            <br />
            Email: {email}
          </p>
        </Section>

        <Section title="What we collect">
          <p>When you send us a message through the contact form, we collect:</p>
          <ul>
            <li>your name and phone number</li>
            <li>your email address, if you give it</li>
            <li>the area of law you need help with, and anything you tell us about your matter.</li>
          </ul>
          <p>We also collect the details you share when you call, email or WhatsApp us.</p>
          <p>
            To protect the form from spam, Cloudflare Turnstile checks that it is being used by a person. It does this
            using information about your browser and device, including your IP address. Our website host, Vercel,
            processes technical information about each visit, such as your IP address, to deliver and secure the website.
            This website does not use advertising or tracking cookies.
          </p>
        </Section>

        <Section title="Why we use it">
          <p>We use your information to:</p>
          <ul>
            <li>reply to your enquiry and arrange a consultation</li>
            <li>send you a confirmation that we received your message, if you gave your email address</li>
            <li>act for you, if you instruct us to take on your matter</li>
            <li>meet our legal and professional obligations.</li>
          </ul>
          <p>
            We use it with your consent, which you give when you send the form, and because we need it to respond to your
            request. We do not sell your information, and we do not use it to send you marketing.
          </p>
        </Section>

        <Section title="Do you have to give it?">
          <p>
            No, giving us your information is voluntary. We need your name and phone number to respond to a form
            enquiry, and your email address is optional. If you would rather not use the form, you are welcome to call
            us or visit our office.
          </p>
        </Section>

        <Section title="Who we share it with">
          <p>
            We use these service providers to run the website and the contact form. They use your information only to
            provide their service to us:
          </p>
          <ul>
            <li>Resend, which delivers the emails sent from the contact form</li>
            <li>Neon, which stores the enquiries sent through the form so that we can keep track of them</li>
            <li>Cloudflare, which runs the spam check on the form</li>
            <li>Vercel, which hosts this website.</li>
          </ul>
          <p>
            If you become our client, we share your information only as your matter requires, for example with the
            court, the Master of the High Court or the Road Accident Fund. We may also share it where the law requires
            us to.
          </p>
        </Section>

        <Section title="Information sent outside South Africa">
          <p>
            Resend, Neon, Cloudflare and Vercel are international companies, so your information may be processed in other
            countries, including the United States. By sending the contact form, you consent to this.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            If you do not go on to instruct us, we keep your enquiry only for as long as we need it to respond and follow
            up, and then delete it. If you instruct us, your information becomes part of your client file, which we keep
            for as long as the law and our professional rules require.
          </p>
        </Section>

        <Section title="How we protect it">
          <p>
            Information sent through this website is encrypted on its way to us. Only people at the firm who need your
            information to deal with your enquiry or matter can see it, and our attorneys are bound by professional
            confidentiality. Enquiries stored by the website can only be opened by people at the firm who sign in with
            an approved email address.
          </p>
        </Section>

        <Section title="Your rights">
          <p>Under POPIA, you have the right to:</p>
          <ul>
            <li>ask whether we hold personal information about you, and for a copy of it</li>
            <li>ask us to correct or delete information that is wrong, out of date or no longer needed</li>
            <li>object to us using your information</li>
            <li>withdraw your consent at any time. This does not affect anything we did before you withdrew it.</li>
          </ul>
          <p>
            To use any of these rights, email us at {email} or call us on{" "}
            <a href={contact.phoneHref}>{contact.phone}</a>. If the law requires us to keep some information, we will
            tell you.
          </p>
        </Section>

        <Section title="Complaints">
          <p>
            If you are unhappy with how we have handled your information, please contact us first so we can try to put
            it right. You also have the right to lodge a complaint with the Information Regulator:
          </p>
          <p>
            Website:{" "}
            <a href="https://inforegulator.org.za/" target="_blank" rel="noopener noreferrer">
              inforegulator.org.za
            </a>
            <br />
            Complaints: <a href="mailto:POPIAComplaints@inforegulator.org.za">POPIAComplaints@inforegulator.org.za</a>
            <br />
            Phone: <a href="tel:+27100235200">010 023 5200</a>
            <br />
            Woodmead North Office Park, 54 Maxwell Drive, Woodmead, Johannesburg, 2191
          </p>
        </Section>

        <Section title="Changes to this notice">
          <p>We may update this notice from time to time. The date at the top shows when it last changed.</p>
        </Section>
      </article>
    </main>
  );
}
