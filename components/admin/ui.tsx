// Shared styles and small pieces for the admin area. It uses the website's
// colours, but plainer layouts: it's a tool, not a brochure.

import Image from "next/image";
import Link from "next/link";
import { btnNavy } from "@/components/ui";

export const card = "rounded border border-card-line bg-white";

export const fieldLabel = "text-[15px] font-bold text-navy";
export const fieldHelp = "m-0 text-sm leading-[1.5] text-muted";
export const fieldError = "m-0 text-sm font-semibold text-[#b42318]";
export const input =
  "w-full rounded-[3px] border border-field-line bg-white px-3 py-2.5 text-base text-navy transition-[border-color,box-shadow] duration-200 focus:border-gold focus:shadow-[0_0_0_3px_rgba(200,155,74,0.2)] focus:outline-none aria-[invalid=true]:border-[#b42318]";

export const btnPrimary = `${btnNavy} min-h-11 cursor-pointer border-0 px-5 text-[15px] disabled:cursor-not-allowed disabled:opacity-60`;
export const btnSecondary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[3px] border border-navy/25 bg-white px-4 text-[15px] font-semibold text-navy no-underline transition-colors duration-200 hover:border-navy hover:text-navy disabled:cursor-not-allowed disabled:opacity-50";
export const btnSmall =
  "inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[3px] border border-navy/20 bg-white px-3 text-sm font-semibold text-navy transition-colors duration-200 hover:border-navy disabled:cursor-not-allowed disabled:opacity-40";
export const btnDanger =
  "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[3px] border border-[#b42318]/30 bg-white px-3 text-sm font-semibold text-[#b42318] transition-colors duration-200 hover:border-[#b42318] hover:bg-[#fef3f2] disabled:opacity-50";

export const notice = "m-0 rounded-[3px] border-l-4 bg-white px-4 py-3 text-[15px] leading-[1.55]";
export const noticeError = `${notice} border-[#b42318] text-[#8a1c12]`;
export const noticeInfo = `${notice} border-gold text-navy`;

export function AdminBrand() {
  return (
    <span className="flex items-center gap-3">
      <span className="inline-flex size-11 flex-none items-center justify-center rounded-full bg-navy shadow-[inset_0_0_0_2px_#C89B4A]">
        <Image src="/logo.png" alt="" width={564} height={550} className="block h-auto w-7" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg tracking-[0.06em] text-navy">DB TSAMAESI</span>
        <span className="font-display-sc text-xs tracking-[0.14em] text-gold-text">Website admin</span>
      </span>
    </span>
  );
}

/** The box around the sign-in pages. */
export function SignInFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-[440px] flex-col gap-6">
        <AdminBrand />
        <div className={`${card} flex flex-col gap-5 p-7 sm:p-8`}>{children}</div>
        <Link href="/" className="text-[15px] font-semibold">
          ← Back to the website
        </Link>
      </div>
    </main>
  );
}

export function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-7 flex flex-col gap-2">
      <h1 className="m-0 font-display text-[clamp(28px,3vw,36px)] leading-[1.15] font-normal text-navy">{title}</h1>
      {description && <p className="m-0 max-w-[640px] text-[16px] leading-[1.6]">{description}</p>}
    </div>
  );
}

/** Shown while a page waits for the database. */
export function Loading() {
  return (
    <p role="status" className="m-0 py-10 text-[15px] text-muted">
      Loading…
    </p>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-ZA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Johannesburg",
});

/** "11 Dec 2026, 14:05", in South African time whatever the server's time zone. */
export function formatDate(date: Date) {
  return dateFormat.format(date);
}
