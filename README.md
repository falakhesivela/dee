# DB Tsamaesi Attorneys website

The website for DB Tsamaesi Attorneys Incorporated, a law firm in Mahikeng, North West: <https://www.tsamaesiinc.co.za>

It's built with Next.js 16 (App Router, with Cache Components turned on) and Tailwind CSS 4, and hosted on Vercel.

## Running it locally

You need Node.js 20 or later and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values (see below)
pnpm dev
```

Then open <http://localhost:3000>.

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

If a required variable is missing, the form doesn't send. It shows the visitor the firm's phone number and email instead, and logs which variable is missing. `.env.example` lists Cloudflare's test keys for local use.

## Where things are

- `lib/site.ts`: the firm's details, contact information, services, FAQs and menu links. Most text changes are made here.
- `app/page.tsx`: the home page, built from the sections in `components/`.
- `app/privacy/page.tsx`: the privacy notice. Change its "last updated" date whenever you edit it.
- `app/layout.tsx`: the header, footer and search engine details shared by every page.
- `app/actions.ts`: what happens when the contact form is sent. It checks the fields and the Turnstile token, emails the firm, and emails the visitor a confirmation.
- `components/ContactForm.tsx` and `components/Turnstile.tsx`: the form and its spam check.
- `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx` and `components/StructuredData.tsx`: details for search engines and social media previews. Add every new page to the sitemap.

## Deploying

Vercel deploys the site when changes are merged into `main`. If a change needs a new environment variable, add it in Vercel before merging.
