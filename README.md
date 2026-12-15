# authoredbyjames.com

Next.js 16 site for **Authored by James**: home page, past work, journal and contact. Content is edited in Sanity, enquiries arrive as email alerts via Resend, and the newsletter is handed to Substack. Hosted on Vercel.

## Go-live checklist

1. **Vercel** — Import this repo (Add New → Project). Framework preset: Next.js, no build settings to change. Commercial sites need a **Pro** team (the Hobby plan is for non-commercial use only).
2. **Domain** — Vercel → Project → Settings → Domains → add `authoredbyjames.com` and `www.authoredbyjames.com`, then set the DNS records Vercel shows at the domain registrar.
3. **Sanity** — At [sanity.io/manage](https://www.sanity.io/manage), create a project (free plan) with a `production` dataset. Then:
   - API → CORS origins: add `https://authoredbyjames.com` and `http://localhost:3000`, both **with credentials**.
   - Copy the Project ID into `NEXT_PUBLIC_SANITY_PROJECT_ID`.
   - Invite James as an Editor.
   - API → Webhooks → add `https://authoredbyjames.com/api/revalidate?secret=YOUR_SECRET` (trigger on create, update and delete). Without it, published changes take about a minute to appear; with it, they're instant.
4. **Resend** — At [resend.com](https://resend.com), add and verify the domain `authoredbyjames.com` (DNS records again). Then create an API key.
5. **Lead sheet** — Create a Google Sheet, for example "Authored by James — Leads", ideally owned by James. Then:
   - In Google Cloud, create a project, enable the **Google Sheets API**, and create a **service account** with a JSON key.
   - Share the sheet with the service account's email as **Editor**.
   - Put the sheet ID, the service account email and the key's `private_key` into the env vars below.
   - The header row is written automatically on the first lead. The Status column starts as "New" so James can track follow-ups.
6. **Environment variables** — Vercel → Settings → Environment Variables. Copy them from `.env.example`. You need at least: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `LEADS_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `LEAD_FROM_EMAIL`, `SANITY_REVALIDATE_SECRET`, `NEXT_PUBLIC_SUBSTACK_URL`, `NEXT_PUBLIC_LINKEDIN_URL` and `NEXT_PUBLIC_BOOKING_URL`. Then redeploy.
7. **Content** — Go to `https://authoredbyjames.com/studio` and fill in Site settings (portrait photo or optional looping video, availability note, client logos), then add past work and journal posts.
8. **Analytics** — Vercel → Analytics → Enable. Form conversions appear under Events: `lead_teardown`, `lead_brief`, `lead_newsletter`, `newsletter_substack` and `cta_*`.
9. **Privacy page** — `/privacy` is a draft. Add James's contact details and the legal entity, and have it reviewed.

Until a Sanity project ID is set, the site shows built-in sample content (in [square brackets]), so previews always build.

## How leads work

Every form submission is **saved as a row in the lead sheet first**, then emailed to James and (if `SLACK_WEBHOOK_URL` is set) posted to Slack. If either step works, the visitor sees success. If both fail, they're asked to try again.

| Form | Where | What happens |
| --- | --- | --- |
| Free profile teardown | Home hero, blog, work, posts | Step 1 asks for the LinkedIn URL, step 2 for an email. Saved to the sheet; James gets an alert; the person gets a confirmation. |
| Brief | Home, `/contact` | Name, email, optional phone, company, LinkedIn, who it's for, timeline and goals. Saved to the sheet; James gets an alert he can reply to directly. |
| Newsletter | Home, blog, posts | Saved to the sheet, then handed to the newsletter provider (see below). No email alert. |

Each row also records the page the form was sent from, the visitor's first page, the referrer and any UTM tags. Spam protection is a hidden honeypot field, a minimum fill time and a per-IP rate limit. Cells starting with `=`, `+`, `-` or `@` are stored as plain text so nothing can run as a formula.

**Changing where leads go:** storage lives in one file, `lib/leadStore.ts`, behind a single `appendLead(row)` function. To use a different destination later (HubSpot, Airtable, Postgres and so on), replace that function. The forms and the email alerts don't change.

### Newsletter: Substack now, Beehiiv later

- **Substack** (`NEXT_PUBLIC_NEWSLETTER_PROVIDER=substack`): Substack has no public API for adding subscribers. The form saves the email, then opens Substack's subscribe page in a new tab with the email pre-filled so the person confirms there.
- **Beehiiv** (`NEXT_PUBLIC_NEWSLETTER_PROVIDER=beehiiv`, plus `BEEHIIV_PUBLICATION_ID` and `BEEHIIV_API_KEY`): the email is added through Beehiiv's API and the form confirms inline, with no new tab.
- **To switch:** export subscribers from Substack (Settings → Subscribers → Export) and import them into Beehiiv. Then change the variable and redeploy. No code changes.

## Develop

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000, editor at /studio
```

## Where things live

- `app/(site)/` — pages
- `components/` — header, floating CTA, forms, cards
- `app/api/lead` — form endpoint (validation and email)
- `sanity/` — content schemas; `sanity.config.ts` for the Studio
- `app/globals.css` — all styles, mobile-first
- `public/brand/` — logos
