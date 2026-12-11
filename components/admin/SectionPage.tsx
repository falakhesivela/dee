import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { readSection } from "@/lib/content";
import { sections, type SectionKey } from "@/lib/content/sections";
import { SectionEditor } from "./SectionEditor";
import { Loading, PageHeading } from "./ui";

async function Editor({ section }: { section: SectionKey }) {
  await requireAdmin();
  const value = await readSection(section);
  return <SectionEditor section={section} initial={value} />;
}

/**
 * An admin page that edits one section of the website. The heading shows at
 * once; the form follows when the signed-in check and the database read finish.
 */
export function SectionPage({ section, notice }: { section: SectionKey; notice?: React.ReactNode }) {
  const { title, description } = sections[section];
  return (
    <>
      <PageHeading title={title} description={description} />
      {notice}
      <Suspense fallback={<Loading />}>
        <Editor section={section} />
      </Suspense>
    </>
  );
}
