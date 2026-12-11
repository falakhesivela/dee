import type { Metadata, Viewport } from "next";
import { Marcellus, Marcellus_SC, Nunito_Sans } from "next/font/google";
import { firm, siteUrl } from "@/lib/site";
import "./globals.css";

// Shared by the public site (app/(site)) and the admin area (app/admin). Each
// adds its own header, footer and metadata.

const nunito = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
  axes: ["opsz"],
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
});

const marcellusSC = Marcellus_SC({
  variable: "--font-marcellus-sc",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: firm.shortName,
};

export const viewport: Viewport = {
  themeColor: "#0f1b2d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-ZA"
      className={`${nunito.variable} ${marcellus.variable} ${marcellusSC.variable} antialiased`}
    >
      <body className="bg-white font-sans text-base text-body">{children}</body>
    </html>
  );
}
