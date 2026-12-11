"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import { sectionKeys, sections } from "@/lib/content/sections";
import { AdminBrand } from "./ui";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/enquiries", label: "Enquiries" },
  ...sectionKeys.map((key) => ({ href: `/admin/${key}`, label: sections[key].short ?? sections[key].title })),
];

export function AdminHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b border-line-strong bg-white">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pt-4 pb-3">
        <Link href="/admin" className="no-underline">
          <AdminBrand />
        </Link>
        <div className="flex items-center gap-4 text-[15px]">
          <a href="/" target="_blank" rel="noopener" className="font-semibold">
            View the website
          </a>
          <form action={signOut}>
            <button
              type="submit"
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-navy underline-offset-4 hover:underline"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
      <nav aria-label="Admin" className="mx-auto max-w-[1100px] overflow-x-auto px-5">
        <ul className="m-0 flex list-none gap-1 p-0 whitespace-nowrap">
          {links.map((l) => {
            const current = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={current ? "page" : undefined}
                  className={`inline-block border-b-[3px] px-2.5 py-2.5 text-[15px] font-semibold no-underline transition-colors duration-200 ${
                    current
                      ? "border-gold text-navy"
                      : "border-transparent text-muted hover:border-gold/50 hover:text-navy"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
