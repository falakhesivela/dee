# DB Tsamaesi Attorneys website

The website for DB Tsamaesi Attorneys Incorporated, a law firm in Mahikeng, North West: <https://www.tsamaesiinc.co.za>

It's built with Next.js 16 (App Router, with Cache Components turned on) and Tailwind CSS 4, and hosted on Vercel. The firm edits the site's content and reads contact form enquiries in its own admin area at `/admin`.

## Running it locally

You need Node.js 20 or later and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values (see below)
pnpm dev
```

Then open <http://localhost:3000>.

Without a database the site shows its original content and `/admin` can't be used. To work on the admin, add `DATABASE_URL` and `ADMIN_EMAILS` to `.env.local` (any Postgres database works; a free Neon branch is easiest) and run `pnpm db:setup` once to create the tables. In development, sign-in links are also printed in the terminal, so you don't need working email to sign in.

`pnpm build` makes a production build and `pnpm lint` checks the code.

## Environment variables

The contact form needs these. Put them in `.env.local` to work locally, and in Vercel (Project → Settings → Environment Variables) for the live site.

| Variable | What it is |
| --- | --- |
| `RESEND_API_KEY` | The Resend API key used to send the emails. |
| `CONTACT_FROM_EMAIL` | The sender, e.g. `Website Enquiry <enquiries@tsamaesiinc.co.za>`. It must be on the domain verified in Resend. |
| `CONTACT_TO_EMAIL` | Optional. Where enquiries go. Defaults to the firm's email in `lib/site.ts`. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | The Cloudflare Turnstile site key. It's built into the page, so redeploy after changing it. |
| `TURNSTILE_SECRET_KEY` | The Cloudflare Turnstile secret key. |

The admin area needs these:

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | The Postgres database holding the edited content and the enquiries. Adding Neon to the Vercel project sets it. |
| `ADMIN_EMAILS` | Who can sign in to `/admin`, separated by commas, for example `owner@tsamaesiinc.co.za`. |
| `BLOB_READ_WRITE_TOKEN` | The Vercel Blob store for uploaded photos. Creating a Blob store in the Vercel project sets it. |

Sign-in emails are sent with the same Resend settings as the contact form.

If a required variable is missing, the form doesn't send. It shows the visitor the firm's phone number and email instead, and logs which variable is missing. `.env.example` lists Cloudflare's test keys for local use.

## The website admin

The owner signs in at `/admin` with a link emailed to them; there's no password. From there they can:

- change the contact details, office hours and social media links
- add, edit, reorder and remove services and FAQs
- edit the "How it works" steps, the home page wording and the footer text
- replace the photo in the About section
- read contact form enquiries, mark them as handled, keep notes on them and delete them.

Saving publishes the change straight away; there's no redeploy. The public pages stay static: they're cached, and a save clears that cache, so the next visitor gets the new version.

### Setting it up on Vercel

1. In the Vercel project, open **Storage** and add a **Neon** Postgres database. This sets `DATABASE_URL`.
2. In **Storage**, create a **Blob** store and connect it to the project. This sets `BLOB_READ_WRITE_TOKEN`.
3. In **Settings → Environment Variables**, add `ADMIN_EMAILS` with the owner's email address.
4. Create the tables: copy the live `DATABASE_URL` into `.env.local` and run `pnpm db:setup`. It's safe to run again.
5. Redeploy, then sign in at <https://www.tsamaesiinc.co.za/admin>.

The site keeps showing its original content until the owner saves a section, so it's safe to deploy before step 4.

### Testing it on Windows (WSL)

On WSL2 the system clock jumps forward every so often, and Next.js 16.4 compares cache timestamps from two different clocks. Locally, that can make a saved change take a while to appear on the public pages, or not appear until you restart `pnpm dev`. Normal servers, including Vercel, aren't affected.

### Changing what can be edited

Each admin page is described in `lib/content/sections.ts`: its fields (which draw the form, and which the server checks when saving), and the original content. To make something else editable, add a field and its default there, then use it in the component. Content saved earlier keeps working: anything missing falls back to the default.

## Where things are

- `lib/content/sections.ts`: everything the owner can edit, with its original wording. The admin forms are drawn from it.
- `lib/content/build.ts`: works out links and repeated text from the content (phone links, the full address, the office hours sentence).
- `lib/content/index.ts`: reads and saves the content. `getContent()` is what the pages use.
- `lib/site.ts`: the firm's name, the web address and the menu links, which the admin doesn't change.
- `app/(site)/page.tsx`: the home page, built from the sections in `components/`.
- `app/(site)/privacy/page.tsx`: the privacy notice. Change its "last updated" date whenever you edit it.
- `app/(site)/layout.tsx`: the header, footer and search engine details shared by the public pages.
- `app/admin/`: the admin area. `app/admin/actions.ts` signs people in and out and saves changes; `components/admin/` has its forms.
- `lib/auth.ts`: sign-in links and sessions. `proxy.ts` sends signed-out visitors to the sign-in page.
- `lib/enquiries.ts` and `db/schema.sql`: the stored enquiries and the database tables.
- `app/actions.ts`: what happens when the contact form is sent. It checks the fields and the Turnstile token, saves the enquiry for the admin, emails the firm, and emails the visitor a confirmation.
- `components/ContactForm.tsx` and `components/Turnstile.tsx`: the form and its spam check.
- `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx` and `components/StructuredData.tsx`: details for search engines and social media previews. Add every new page to the sitemap.

## Deploying

Vercel deploys the site when changes are merged into `main`. If a change needs a new environment variable, add it in Vercel before merging. If it changes `db/schema.sql`, run `pnpm db:setup` against the live database too.
