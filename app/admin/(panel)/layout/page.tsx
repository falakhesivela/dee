import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.layout.title };

export default function EditLayoutPage() {
  return <SectionPage section="layout" />;
}
