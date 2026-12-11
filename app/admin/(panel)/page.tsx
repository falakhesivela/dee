import Link from "next/link";
import { Suspense } from "react";
import { card, formatDate, Loading, PageHeading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { lastSaved } from "@/lib/content";
import { sectionKeys, sections } from "@/lib/content/sections";
import { countEnquiries } from "@/lib/enquiries";

const tile = `${card} flex flex-col gap-2 p-5 no-underline transition-[border-color,box-shadow] duration-200 hover:border-gold hover:shadow-[0_12px_30px_-22px_rgba(15,27,45,0.5)]`;

export default function AdminHome() {
  return (
    <div className="flex flex-col pb-12">
      <PageHeading title="Website admin" />
      <Suspense fallback={<Loading />}>
        <Overview />
      </Suspense>
    </div>
  );
}

async function Overview() {
  const admin = await requireAdmin();
  const [counts, saved] = await Promise.all([countEnquiries(), lastSaved()]);

  return (
    <div className="-mt-4 flex flex-col gap-8">
      <p className="m-0 text-[16px]">Signed in as {admin.email}.</p>

      <Link href="/admin/enquiries" className={`${tile} border-l-4 border-l-gold`}>
        <span className="font-display text-[24px] text-navy">Enquiries</span>
        <span className="text-[16px] text-body">
          {counts.new === 0 ? (
            "No new enquiries."
          ) : (
            <>
              <strong className="text-navy">
                {counts.new} new {counts.new === 1 ? "enquiry" : "enquiries"}
              </strong>{" "}
              from the contact form.
            </>
          )}
        </span>
      </Link>

      <section className="flex flex-col gap-4" aria-labelledby="edit-heading">
        <div className="flex flex-col gap-1">
          <h2 id="edit-heading" className="m-0 font-display text-[26px] font-normal text-navy">
            Edit the website
          </h2>
          <p className="m-0 text-[15.5px] leading-[1.6]">
            Changes appear on the website as soon as you save them.
          </p>
        </div>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4 p-0">
          {sectionKeys.map((key) => {
            const change = saved[key];
            return (
              <li key={key} className="flex">
                <Link href={`/admin/${key}`} className={`${tile} w-full`}>
                  <span className="text-[17px] font-bold text-navy">{sections[key].title}</span>
                  <span className="text-[15px] leading-[1.5] text-body">{sections[key].description}</span>
                  <span className="mt-auto pt-1 text-[13.5px] text-muted">
                    {change ? `Last changed ${formatDate(change.at)}` : "Not changed yet"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
