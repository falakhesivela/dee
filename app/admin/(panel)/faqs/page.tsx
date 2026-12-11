import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.faqs.title };

export default function EditFaqsPage() {
  return <SectionPage section="faqs" />;
}
