import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { About, Commitment, HowItWorks, Services } from "@/components/Sections";
import { StructuredData } from "@/components/StructuredData";
import { getContent } from "@/lib/content";

export default async function Home() {
  const content = await getContent();
  return (
    <>
      <StructuredData content={content} />
      <main>
        <Hero contact={content.contact} hero={content.text.hero} />
        <About text={content.text} />
        <Services services={content.services} />
        <Commitment text={content.text} />
        <HowItWorks steps={content.steps} />
        <Faq faqs={content.faqs} contact={content.contact} />
        <Contact content={content} />
      </main>
    </>
  );
}
