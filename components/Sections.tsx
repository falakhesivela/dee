import Image from "next/image";
import { Fragment } from "react";
import type { SiteContent } from "@/lib/content/build";
import { ArrowRight, CheckBadge, ServiceGlyph, ShieldIcon } from "./icons";
import { DiamondRule, Eyebrow, placeClass, ringCircle, sectionTitle, type Place } from "./ui";

type Text = SiteContent["text"];

/** Splits text at empty lines into paragraphs. */
function paragraphs(text: string) {
  return text.split(/\n\s*\n/).filter(Boolean);
}

export function About({ text, place }: { text: Text; place: Place }) {
  const { about } = text;
  return (
    <section id="about" className={placeClass(place)}>
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-20 gap-y-14 py-[clamp(72px,9vw,120px)]">
        <div className="relative max-w-[520px] flex-[1_1_420px] pr-[22px] pb-[22px]">
          <div aria-hidden="true" className="absolute right-0 bottom-0 h-[82%] w-[82%] rounded-[3px] border-2 border-gold" />
          <Image
            src={about.photo.src}
            alt={about.photo.alt}
            width={1200}
            height={900}
            sizes="(max-width: 980px) 100vw, 520px"
            className="relative block aspect-[4/3] w-full rounded-[3px] object-cover"
          />
          <div className="absolute bottom-11 -left-4 flex flex-col gap-0.5 rounded-[3px] border-b-[3px] border-gold bg-navy px-[22px] py-4 text-white">
            <span className="font-display-sc text-[13px] tracking-[0.14em] text-gold-light">{about.badgeTitle}</span>
            <span className="font-display text-lg">{about.badgeText}</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
          <Eyebrow>{about.eyebrow}</Eyebrow>
          <h2 className={sectionTitle}>{about.title}</h2>
          {paragraphs(about.body).map((p, i) => (
            <p key={i} className="m-0 text-[17px] leading-[1.75] whitespace-pre-line">
              {p}
            </p>
          ))}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-3.5 pt-2.5">
            {text.values.map((v, i) => (
              <div key={i} className="flex items-center gap-2.5 font-bold text-navy">
                <CheckBadge />
                {v}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services({
  services,
  enquire,
  place,
}: {
  services: SiteContent["services"];
  /** The wording of the link under each service. */
  enquire: string;
  place: Place;
}) {
  return (
    <section id="services" className={placeClass(place)}>
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-col gap-12 py-[clamp(72px,9vw,112px)]">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex w-full max-w-[640px] items-center">
            <span aria-hidden="true" className="h-px flex-1 bg-gold" />
            <h2 className="m-0 rounded-full bg-navy px-[34px] py-2.5 font-display-sc text-[clamp(22px,2.6vw,28px)] font-normal tracking-[0.08em] whitespace-nowrap text-gold-light">
              {services.heading}
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-gold" />
          </div>
          <p className="m-0 max-w-[600px] text-[17px] leading-[1.7]">{services.intro}</p>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(330px,100%),1fr))] gap-6">
          {services.items.map((s) => (
            <article
              key={s.title}
              className="flex flex-col gap-4 rounded border border-card-line bg-white px-8 pt-[34px] pb-[30px] transition duration-250 hover:-translate-y-[3px] hover:border-gold hover:shadow-[0_18px_40px_-24px_color-mix(in_srgb,var(--color-navy)_45%,transparent)]"
            >
              <span className={`${ringCircle} size-16`}>
                <ServiceGlyph icon={s.icon} />
              </span>
              <h3 className="m-0 font-display text-[23px] leading-[1.2] font-normal text-navy">{s.title}</h3>
              <p className="m-0 text-[15.5px] leading-[1.65]">{s.body}</p>
              <ul className="m-0 flex list-none flex-col gap-2 border-t border-line p-0 pt-3.5 text-[14.5px] text-navy">
                {s.points.map((p, i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="diamond size-1.5 bg-gold" />
                    {p}
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className="group mt-auto inline-flex items-center gap-2 pt-1.5 text-[14.5px] font-bold text-navy no-underline transition-[gap,color] duration-200 hover:gap-3 hover:text-gold-text"
              >
                {enquire}
                <ArrowRight className="text-gold" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CommitmentItem({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-[1_1_340px] items-start gap-5">
      <span className="inline-flex size-[60px] flex-none items-center justify-center rounded-full text-gold-light shadow-[inset_0_0_0_2px_var(--color-gold)]">
        {icon}
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 font-display-sc text-[26px] font-normal tracking-[0.04em] text-gold-light">{title}</h2>
        <p className="m-0 text-[17px] leading-[1.6] whitespace-pre-line text-on-navy">{children}</p>
      </div>
    </div>
  );
}

export function Commitment({ text, first }: { text: Text; first: boolean }) {
  const { commitment } = text;
  return (
    // Its emblem overlaps the section above. Straight after the top of the
    // page there's nothing to overlap, so it gets a gap instead.
    <section id="commitment" className={`relative z-[2] border-t-4 border-gold bg-navy text-white ${first ? "mt-24" : ""}`}>
      <div className="absolute -top-[78px] left-1/2 flex size-[148px] -translate-x-1/2 items-center justify-center rounded-full bg-navy shadow-[0_0_0_4px_var(--color-gold),inset_0_0_0_8px_var(--color-navy),inset_0_0_0_9px_color-mix(in_srgb,var(--color-gold-light)_60%,transparent)]">
        <Image src="/logo.png" alt="DB Tsamaesi emblem" width={564} height={550} className="block h-auto w-20" />
      </div>
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-wrap justify-between gap-x-[200px] gap-y-12 pt-[116px] pb-[72px]">
        <CommitmentItem title={commitment.title1} icon={<ServiceGlyph icon="people" size={26} />}>
          {commitment.text1}
        </CommitmentItem>
        <CommitmentItem title={commitment.title2} icon={<ShieldIcon size={26} strokeWidth={1.6} />}>
          {commitment.text2}
        </CommitmentItem>
      </div>
      <div className="bg-gold text-navy">
        <div className="px-gutter mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-7 gap-y-1.5 py-[15px] font-display-sc text-base tracking-[0.3em]">
          {text.values.map((v, i) => (
            <Fragment key={i}>
              {i > 0 && <span aria-hidden="true">|</span>}
              <span>{v}</span>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks({ steps, place }: { steps: SiteContent["steps"]; place: Place }) {
  return (
    <section id="how-it-works" className={placeClass(place)}>
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-col items-center gap-[52px] pt-[clamp(72px,9vw,112px)] pb-[clamp(56px,7vw,88px)]">
        <div className="flex flex-col items-center gap-[18px] text-center">
          <Eyebrow line={false}>{steps.eyebrow}</Eyebrow>
          <h2 className={sectionTitle}>{steps.title}</h2>
          <DiamondRule />
        </div>
        <div
          className={`relative w-full ${place.tone === "cream" ? "[--step-ring:var(--color-cream)]" : "[--step-ring:#fff]"}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-[16.6%] top-9 border-t-2 border-dashed border-gold-dash max-[860px]:hidden"
          />
          <ol className="relative m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-x-8 gap-y-10 p-0">
            {steps.items.map((s, i) => (
              <li key={i} className="flex flex-col items-center gap-3.5 px-3 text-center">
                {/* The ring around each number hides the dashed line, so it matches the background. */}
                <span
                  className={`${ringCircle} size-[72px] font-display text-[30px] shadow-[0_0_0_6px_var(--step-ring),inset_0_0_0_2px_var(--color-gold)]`}
                >
                  {i + 1}
                </span>
                <h3 className="mt-1.5 mb-0 font-display text-[23px] font-normal text-navy">{s.title}</h3>
                <p className="m-0 max-w-[300px] text-[15.5px] leading-[1.65]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** "Dineo Mokoena" → "DM". */
function initials(name: string) {
  const words = name.split(/\s+/).filter((w) => /^\p{L}/u.test(w));
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((w) => w.charAt(0).toUpperCase()).join("");
}

export function Team({ team, place }: { team: SiteContent["team"]; place: Place }) {
  return (
    <section id="team" className={placeClass(place)}>
      <div className="px-gutter mx-auto flex max-w-[1240px] flex-col items-center gap-12 py-[clamp(72px,9vw,112px)]">
        <div className="flex flex-col items-center gap-[18px] text-center">
          <Eyebrow line={false}>{team.eyebrow}</Eyebrow>
          <h2 className={sectionTitle}>{team.title}</h2>
          <DiamondRule />
          {team.intro && <p className="m-0 max-w-[640px] text-[17px] leading-[1.7]">{team.intro}</p>}
        </div>
        <ul className="m-0 grid w-full list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),340px))] justify-center gap-6 p-0">
          {team.members.map((m, i) => (
            <li key={i} className="flex flex-col overflow-hidden rounded border border-card-line bg-white">
              {m.photo.src ? (
                <Image
                  src={m.photo.src}
                  alt={m.photo.alt}
                  width={800}
                  height={1000}
                  sizes="(max-width: 640px) 100vw, 340px"
                  className="block aspect-[4/5] w-full object-cover"
                />
              ) : (
                <div aria-hidden="true" className="flex aspect-[4/5] w-full items-center justify-center bg-navy">
                  <span className={`${ringCircle} size-32 font-display text-[44px] tracking-[0.04em]`}>
                    {initials(m.name)}
                  </span>
                </div>
              )}
              <div className="flex flex-1 flex-col gap-2 border-t-[3px] border-gold px-6 pt-5 pb-6">
                <h3 className="m-0 font-display text-[23px] leading-[1.2] font-normal text-navy">{m.name}</h3>
                <p className="m-0 font-display-sc text-[14.5px] tracking-[0.1em] text-gold-text">{m.role}</p>
                {m.qualifications && <p className="m-0 text-[14.5px] leading-[1.5] text-muted">{m.qualifications}</p>}
                {m.bio && (
                  <p className="m-0 mt-1 border-t border-line pt-3.5 text-[15.5px] leading-[1.65] whitespace-pre-line">
                    {m.bio}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
