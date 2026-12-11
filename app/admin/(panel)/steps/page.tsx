import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.steps.title };

export default function EditStepsPage() {
  return <SectionPage section="steps" />;
}
