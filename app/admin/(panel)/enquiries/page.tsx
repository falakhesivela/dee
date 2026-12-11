import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { markEnquiry, removeEnquiry, saveEnquiryNote } from "@/app/admin/actions";
import { ConfirmButton, SubmitButton } from "@/components/admin/FormButtons";
import {
  btnDanger,
  btnSmall,
  card,
  fieldLabel,
  formatDate,
  input,
  Loading,
  PageHeading,
} from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { countEnquiries, listEnquiries, type Enquiry, type EnquiryFilter } from "@/lib/enquiries";

export const metadata: Metadata = { title: "Enquiries" };

const filters: { value: EnquiryFilter; label: string }[] = [
  { value: "new", label: "New" },
  { value: "handled", label: "Handled" },
  { value: "all", label: "All" },
];

const emptyMessages: Record<EnquiryFilter, string> = {
  new: "No new enquiries. When someone sends the contact form, it appears here.",
  handled: "No enquiries have been marked as handled yet.",
  all: "No enquiries yet. When someone sends the contact form, it appears here.",
};

function hrefFor(show: EnquiryFilter, page = 1) {
  const params = new URLSearchParams();
  if (show !== "new") params.set("show", show);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/admin/enquiries${query ? `?${query}` : ""}`;
}

function EnquiryCard({ enquiry: e }: { enquiry: Enquiry }) {
  const isNew = e.status === "new";
  return (
    <li className={`${card} flex flex-col gap-4 p-5 sm:p-6 ${isNew ? "border-l-4 border-l-gold" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-lg font-bold break-words text-navy">{e.name}</h2>
          <p className="m-0 text-sm text-muted">
            <time dateTime={e.createdAt.toISOString()}>{formatDate(e.createdAt)}</time>
            {e.area && <> · {e.area}</>}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold tracking-[0.04em] uppercase ${
            isNew ? "bg-gold/20 text-gold-text" : "bg-line text-muted"
          }`}
        >
          {isNew ? "New" : "Handled"}
        </span>
      </div>

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]">
        <dt className="text-muted">Phone</dt>
        <dd className="m-0 font-semibold">
          <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}>{e.phone}</a>
        </dd>
        <dt className="text-muted">Email</dt>
        <dd className="m-0 font-semibold break-all">
          {e.email ? <a href={`mailto:${e.email}`}>{e.email}</a> : <span className="text-muted">Not given</span>}
        </dd>
      </dl>

      <p className="m-0 rounded-[3px] bg-cream px-4 py-3 text-[15.5px] leading-[1.6] break-words whitespace-pre-wrap">
        {e.message || <span className="text-muted italic">No message</span>}
      </p>

      {/* Keyed by the saved note, so the box shows what was saved after each save. */}
      <form key={e.note} action={saveEnquiryNote} className="flex flex-col gap-1.5">
        <input type="hidden" name="id" value={e.id} />
        <label htmlFor={`note-${e.id}`} className={fieldLabel}>
          Your notes <span className="font-normal text-muted">(only people signed in here see these)</span>
        </label>
        <textarea
          id={`note-${e.id}`}
          name="note"
          rows={2}
          maxLength={2000}
          defaultValue={e.note}
          className={`${input} resize-y text-[15px]`}
        />
        <div>
          <SubmitButton pendingText="Saving…" className={btnSmall}>
            Save note
          </SubmitButton>
        </div>
      </form>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <form action={markEnquiry}>
          <input type="hidden" name="id" value={e.id} />
          <input type="hidden" name="status" value={isNew ? "handled" : "new"} />
          <SubmitButton pendingText="Saving…" className={btnSmall}>
            {isNew ? "✓ Mark as handled" : "Mark as new"}
          </SubmitButton>
        </form>
        <form action={removeEnquiry}>
          <input type="hidden" name="id" value={e.id} />
          <ConfirmButton
            message={`Delete the enquiry from ${e.name} for good? This can't be undone. The email you were sent isn't affected.`}
            className={btnDanger}
          >
            Delete
          </ConfirmButton>
        </form>
      </div>
    </li>
  );
}

export default function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  return (
    <div className="flex flex-col pb-12">
      <PageHeading
        title="Enquiries"
        description="Messages sent through the contact form, newest first. Each one is also emailed to you. Delete enquiries you no longer need: the privacy notice promises not to keep them longer than necessary."
      />
      <Suspense fallback={<Loading />}>
        <EnquiryList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EnquiryList({ searchParams }: { searchParams: PageProps<"/admin/enquiries">["searchParams"] }) {
  await requireAdmin();
  const params = await searchParams;
  const show: EnquiryFilter = params.show === "handled" || params.show === "all" ? params.show : "new";
  const page = Math.min(Math.max(1, Math.floor(Number(params.page)) || 1), 1000);
  const [counts, { items, hasMore }] = await Promise.all([countEnquiries(), listEnquiries(show, page)]);
  const countFor = { new: counts.new, handled: counts.handled, all: counts.new + counts.handled };

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Show enquiries" className="-mt-2 flex flex-wrap gap-2">
        {filters.map((f) => {
          const current = f.value === show;
          return (
            <Link
              key={f.value}
              href={hrefFor(f.value)}
              aria-current={current ? "page" : undefined}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold no-underline ${
                current
                  ? "border-navy bg-navy text-white hover:text-white"
                  : "border-navy/20 bg-white text-navy hover:border-navy"
              }`}
            >
              {f.label}
              <span className={current ? "text-gold-light" : "text-muted"}>{countFor[f.value]}</span>
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <p className={`${card} m-0 p-6 text-[15.5px]`}>
          {page > 1 ? "There are no more enquiries." : emptyMessages[show]}
        </p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-4 p-0">
          {items.map((e) => (
            <EnquiryCard key={e.id} enquiry={e} />
          ))}
        </ol>
      )}

      {(page > 1 || hasMore) && (
        <nav aria-label="More enquiries" className="flex justify-between gap-4 text-[15px] font-semibold">
          {page > 1 ? <Link href={hrefFor(show, page - 1)}>← Newer</Link> : <span />}
          {hasMore && <Link href={hrefFor(show, page + 1)}>Older →</Link>}
        </nav>
      )}
    </div>
  );
}
