import Link from "next/link";
import { btnNavy, Eyebrow, sectionTitle } from "@/components/ui";

// Shown, with the website's header and footer, for an address that isn't one
// of the owner's pages: for example, a page that has been removed or renamed.
export default function NotFound() {
  return (
    <main className="bg-cream">
      <div className="px-gutter mx-auto flex max-w-[820px] flex-col items-start gap-5 py-[clamp(72px,10vw,140px)]">
        <Eyebrow>Page not found</Eyebrow>
        <h1 className={sectionTitle}>We couldn’t find that page</h1>
        <p className="m-0 text-[17px] leading-[1.7]">
          It may have moved, or the link may have a mistake in it. Everything about the firm is on the home page.
        </p>
        <Link href="/" className={`${btnNavy} mt-2 min-h-[50px] px-6`}>
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
