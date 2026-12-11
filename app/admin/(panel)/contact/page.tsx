import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.contact.title };

export default function EditContactPage() {
  return <SectionPage section="contact" />;
}
