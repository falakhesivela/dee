import { Hero } from "@/components/Hero";
import { About, Commitment, HowItWorks, Services } from "@/components/Sections";
import { Faq } from "@/components/Faq";
import { Contact } from "@/components/Contact";
import { StructuredData } from "@/components/StructuredData";

export default function Home() {
  return (
    <>
      <StructuredData />
      <main>
        <Hero />
        <About />
        <Services />
        <Commitment />
        <HowItWorks />
        <Faq />
        <Contact />
      </main>
    </>
  );
}
