import type { Metadata } from "next";
import { SectionPage } from "@/components/admin/SectionPage";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.services.title };

export default function EditServicesPage() {
  return <SectionPage section="services" />;
}
