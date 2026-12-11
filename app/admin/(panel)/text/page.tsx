import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.text.title };

export default function EditTextPage() {
  return <SectionPage section="text" />;
}
