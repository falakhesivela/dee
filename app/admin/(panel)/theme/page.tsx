import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.theme.title };

export default function EditColoursPage() {
  return <SectionPage section="theme" />;
}
