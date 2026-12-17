# Noura Lawyers — Phase 1: Technical Audit & Implementation Plan

Date: 2026-12-17. Scope: four Google Ads landing pages added to the existing Vercel project without touching the existing site.

## 1. What exists today

**Source availability.** No original development source is available. The workspace holds only the compiled Vite build (`index.html`, one 362 KB JS bundle, one 25 KB CSS bundle, `media/`). No GitHub repository is connected to the Vercel project. The Vercel project has no environment variables.

**Vercel project** (team `virgoteam`, project `noura-lawyers`, id `prj_AxhPIjlLSmCTHJOsiPubbSnYykLm`):
- 3 production deployments, all `source: "drop"` (drag-and-drop upload of a folder named `src`). Latest: `dpl_A9urhxkEhAVEHM5jxRpMuYsXdqe7`.
- Framework preset: none. Node 24. Region `iad1`.
- Domains: `noura-lawyers.vercel.app` only. No custom domain yet.
- Deployment protection: Vercel Authentication enabled for all deployment URLs except production. Preview deployments will require a Vercel login or a share link to view.
- Deployed `vercel.json` is `{"cleanUrls":true,"trailingSlash":false}`. No rewrites.
- The deployed files are byte-for-byte the same set as the uploaded zip.

**Confirmed production bug.** `https://noura-lawyers.vercel.app/about` returns HTTP 404 (`x-vercel-error: NOT_FOUND`). Every route except `/` fails on direct load or refresh because the React Router SPA has no fallback rewrite. This would also break Google Ads final-URL checks if any existing page were used. The fix is a catch-all rewrite to `/index.html`, ordered after the landing pages and static files.

**Existing routes.** `/`, `/about`, `/services`, `/services/:slug` (5 services), `/experts`, `/contact`. Nav, footer, fonts, colours, grain overlay and animation patterns are all identifiable in the bundle and will be reproduced, not imported.

**Trailing slash.** The requested URLs end in `/`. The existing config sets `trailingSlash: false`, so Vercel will 308-redirect `/criminal-lawyers-dubai/` to `/criminal-lawyers-dubai`. Both forms will resolve; the canonical URL will be the no-slash form to match the existing site. If you prefer the slash form, it is a one-line config change, but it applies site-wide.

**Business facts in the bundle** (provisional, need confirmation): phone +971 4 241 3555, email info@nouralawyers.com, address 1702 The Oberoi Centre, Al A'amal St, Business Bay, P.O. Box 414224, Dubai. No WhatsApp number exists anywhere in the site; one must be supplied. Hero says "Noura Almeazmi", team page says "Noura Almaazmi", reference site is almaazmilawyers.com.

**Existing form.** Validates in the browser and shows success without sending anything. Will not be reused.

## 2. Constraints that shape the approach

1. The minified bundle must not be edited. Therefore the existing React app cannot gain new routes, and its service list cannot be changed without the source. Removing old services from the existing site requires either the original `src/` or a rebuild; this is out of scope for the landing pages and is listed as a pending decision.
2. The landing pages must live in the same Vercel project and not collide with the SPA's routes.
3. Google Ads crawlers need plain, fast, publicly accessible HTML with real metadata, which a client-rendered SPA does not provide well anyway.

## 3. Recommended architecture: isolated static landing pages beside the SPA

Build the four pages as pre-rendered static HTML with a shared template, deployed in the same project. The existing SPA files are carried through untouched as static assets.

**Tooling:** Astro (static output, zero JS by default, one layout + content config per page) with Tailwind configured to the same tokens (gold `#C9A86A`, gold-soft `#B2965E`, ink `#050505`, Instrument Serif, Barlow). Small vanilla-JS islands for the form, sticky mobile bar and tracking. No React needed.

**Repository layout**
```
noura-lawyers/
├── public/                      # existing site, copied verbatim to the deploy root
│   ├── index.html               # existing SPA entry (unchanged)
│   ├── assets/                  # existing JS/CSS bundles (unchanged)
│   ├── media/                   # existing media + new landing-page images
│   ├── robots.txt, sitemap.xml, favicon
├── src/
│   ├── layouts/LandingLayout.astro        # head, SEO, JSON-LD, header, footer, sticky bar
│   ├── components/landing/*.astro        # Hero, LeadForm, TrustBar, ServiceCards, WhoWeAssist,
│   │                                       WhyNoura, Process, Lawyers, FAQ, FinalCTA, Disclaimer
│   ├── content/landing/
│   │   ├── real-estate.ts, family-divorce.ts, debt-recovery.ts, criminal-defence.ts
│   │   └── shared.ts            # firm facts, lawyers, process steps, disclaimer text
│   ├── pages/
│   │   ├── real-estate-lawyers-dubai.astro
│   │   ├── family-divorce-lawyers-dubai.astro
│   │   ├── debt-recovery-lawyers-dubai.astro
│   │   └── criminal-lawyers-dubai.astro
│   ├── scripts/ (form.ts, tracking.ts, attribution.ts)
│   └── styles/landing.css
├── api/lead.ts                  # Vercel serverless function: validate, spam-check, deliver
├── vercel.json                  # cleanUrls + ordered rewrites + security/cache headers
├── astro.config.mjs, tailwind.config.mjs, package.json, .env.example
└── docs/DEV-CHECKLIST.md
```

**Routing (`vercel.json`).** Static files and `/api/*` are served first by the filesystem. Then one rewrite `"/(.*)" -> "/index.html"` restores the SPA for `/about`, `/services/...`, etc. This fixes the existing 404 bug as a side effect.

**Form delivery (`/api/lead`).** Server-side validation (name, E.164 phone, email, service enum, contact method, consent), honeypot field, minimum time-to-submit, per-IP rate limit, payload size cap, no case-detail free text beyond a short optional message. Delivery via email provider (Resend recommended: one API key, sends to info@ and any CC). Optional second sink: a webhook URL (Zapier/Make/CRM) if you have one. If no provider key is configured, the endpoint returns an error and the page shows a "please call us" fallback; it never fakes success. Secrets live only in Vercel environment variables.

**Tracking.** One `tracking.ts` module pushing to `dataLayer`: `lead_submit_success`, `click_call`, `click_whatsapp`, `click_email`. Each fires once per page view (deduplicated). UTM/gclid/gbraid/wbraid are captured on landing, stored first-party, and attached to the lead payload only. No PII is pushed to the dataLayer. GTM container ID, GA4 ID and Ads conversion label are environment variables; absent values disable the snippets and are logged as pending.

**SEO.** Per-page title/description/canonical/Open Graph, single H1, `LegalService` JSON-LD with the confirmed address and phone, `robots.txt` + `sitemap.xml` listing the four pages, lazy-loaded below-fold images, `prefers-reduced-motion` respected.

**Workflow.** New private GitHub repo connected to the Vercel project. Work on branch `landing-pages`; every push creates a preview deployment; production is only updated when you merge after approving the preview. A snapshot of the current production files is committed first as the baseline, so rollback is one click.

## 4. Decisions and inputs needed from you

| # | Item | Why it matters |
|---|---|---|
| 1 | Approve this approach | Gate before any implementation |
| 2 | Create a GitHub repo and connect it to the Vercel project (recommended) | Preview deployments, rollback, and durable source. Without it, every change is another manual upload |
| 3 | WhatsApp number (with country code) | Required for the WhatsApp CTA; will not be invented |
| 4 | Confirm phone, email, address, firm name spelling (Almeazmi vs Almaazmi) | Goes into JSON-LD, footer, CTAs |
| 5 | Lead delivery: Resend API key (or another provider/CRM webhook) and the inbox that should receive leads | Form cannot be verified end-to-end without it |
| 6 | GTM / GA4 / Google Ads conversion IDs, if they exist | Otherwise documented as pending |
| 7 | Which lawyers may be shown on each page, with photos and verified titles | The site currently shows 20 placeholder avatars; unverified profiles will not be published |
| 8 | Which old services to remove from the existing site | Needs the original source; out of scope for the bundle-only approach |
| 9 | Final production domain (custom domain or keep vercel.app) | Canonical URLs and Ads final URLs |

Nothing in production has been modified during this audit.
