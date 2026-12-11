import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.pages.title };

export default function EditPagesPage() {
  return <SectionPage section="pages" />;
}
