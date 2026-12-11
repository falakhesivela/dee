import type { Metadata } from "next";

// The website admin, where the owner edits the site and reads enquiries. Kept
// out of search engines, and has none of the public site's header or footer.

export const metadata: Metadata = {
  title: { default: "Website admin", template: "%s | Website admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-screen bg-cream">{children}</div>;
}
