import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SectionPage } from "@/components/admin/SectionPage";
import { noticeInfo } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { readSection } from "@/lib/content";
import { sections } from "@/lib/content/sections";

export const metadata: Metadata = { title: sections.team.title };

/** Says where to switch the section on, while it's hidden. */
async function HiddenNotice() {
  await requireAdmin();
  const layout = await readSection("layout");
  if (layout.blocks.find((b) => b.key === "team")?.show) return null;
  return (
    <p className={`${noticeInfo} mb-6`}>
      The team section is hidden on the website for now, so you can get it ready first. To show it, tick “Team” under{" "}
      <Link href="/admin/layout">{sections.layout.title}</Link>.
    </p>
  );
}

export default function EditTeamPage() {
  return (
    <SectionPage
      section="team"
      notice={
        <Suspense>
          <HiddenNotice />
        </Suspense>
      }
    />
  );
}
