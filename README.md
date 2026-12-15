# authoredbyjames.com

Next.js 16 site for **Authored by James**: home page, past work, journal and contact. Content is edited in Sanity, enquiries arrive as email alerts via Resend, and the newsletter is handed to Substack. Hosted on Vercel.

## Go-live checklist

1. **Vercel** — Import this repo (Add New → Project). Framework preset: Next.js, no build settings to change. Commercial sites need a **Pro** team (the Hobby plan is for non-commercial use only).
2. **Domain** — Vercel → Project → Settings → Domains → add `authoredbyjames.com` and `www.authoredbyjames.com`, then set the DNS records Vercel shows at the domain registrar.
3. **Sanity** — At [sanity.io/manage](https://www.sanity.io/manage), create a project (free plan) with a `production` dataset. Then:
   - API → CORS origins: add `https://authoredbyjames.com` and `http://localhost:3000`, both **with credentials**.
   - Copy the Project ID into `NEXT_PUBLIC_SANITY_PROJECT_ID`.
   - Invite James as an Editor.
   - API → Webhooks → add `https://authoredbyjames.com/api/revalidate?secret=YOUR_SECRET` (trigger on create, update and delete). Without it, published changes take up to an hour to appear.
4. **Resend** — At [resend.com](https://resend.com), add and verify the domain `authoredbyjames.com` (DNS records again). Then create an API key.
5. **Environment variables** — Vercel → Settings → Environment Variables. Copy them from `.env.example`. You need at least: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `LEAD_FROM_EMAIL`, `SANITY_REVALIDATE_SECRET`, `NEXT_PUBLIC_SUBSTACK_URL`, `NEXT_PUBLIC_LINKEDIN_URL` and `NEXT_PUBLIC_BOOKING_URL`. Then redeploy.
6. **Content** — Go to `https://authoredbyjames.com/studio` and fill in Site settings (portrait, availability note, client logos), then add past work and journal posts.
7. **Analytics** — Vercel → Analytics → Enable. Form conversions appear under Events: `lead_teardown`, `lead_brief`, `lead_newsletter`, `newsletter_substack` and `cta_*`.
8. **Privacy page** — `/privacy` is a draft. Add James's contact details and the legal entity, and have it reviewed.

Until a Sanity project ID is set, the site shows built-in sample content (in [square brackets]), so previews always build.

## How leads work

| Form | Where | What happens |
| --- | --- | --- |
| Free profile teardown | Home hero, blog, work, posts | Step 1 asks for the LinkedIn URL, step 2 for an email. James gets an alert, and the person gets a confirmation. |
| Brief | Home, `/contact` | Name, email, LinkedIn, company, who it's for, timeline and goals. James gets an alert he can reply to directly. |
| Newsletter | Home, blog, posts | Opens Substack's subscribe page in a new tab with the email pre-filled. Without a Substack URL, the sign-up is emailed to James instead. |

Every alert includes the page the form was sent from, the visitor's first page, the referrer and any UTM tags. Spam protection is a hidden honeypot field, a minimum fill time and a per-IP rate limit.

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
