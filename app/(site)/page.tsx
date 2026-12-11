import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { About, Commitment, HowItWorks, Services, Team } from "@/components/Sections";
import { StructuredData } from "@/components/StructuredData";
import type { Place } from "@/components/ui";
import { getContent } from "@/lib/content";

export default async function Home() {
  const content = await getContent();
  const { home } = content;

  // The owner chooses which sections show, and their order (Layout and menu
  // in the admin). Backgrounds alternate white and cream down the page; the
  // navy band has its own.
  let tones = 0;
  const places = home.map((key, i): Place => ({
    tone: key === "commitment" ? "white" : tones++ % 2 === 0 ? "white" : "cream",
    beforeBand: home[i + 1] === "commitment",
  }));

  return (
    <>
      <StructuredData content={content} />
      <main>
        <Hero contact={content.contact} text={content.text} showServices={home.includes("services")} />
        {home.map((key, i) => {
          const place = places[i];
          switch (key) {
            case "about":
              return <About key={key} text={content.text} place={place} />;
            case "team":
              return <Team key={key} team={content.team} place={place} />;
            case "services":
              return (
                <Services key={key} services={content.services} enquire={content.text.buttons.enquire} place={place} />
              );
            case "commitment":
              return <Commitment key={key} text={content.text} first={i === 0} />;
            case "steps":
              return <HowItWorks key={key} steps={content.steps} place={place} />;
            case "faq":
              return <Faq key={key} faqs={content.faqs} contact={content.contact} place={place} />;
            case "contact":
              return <Contact key={key} content={content} place={place} />;
          }
        })}
      </main>
    </>
  );
}
