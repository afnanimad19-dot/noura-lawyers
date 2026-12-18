# Development Checklist — Noura Lawyers Google Ads landing pages

Updated: 2026-12-17. Repo: https://github.com/afnanimad19-dot/noura-lawyers (branch `main`). Vercel project: `noura-lawyers` (team virgoteam).

## Completed
- [x] Phase 1 — technical audit of the compiled build and Vercel project (`AUDIT-AND-PLAN.md`)
- [x] Phase 2 — four landing pages: `/real-estate-lawyers-dubai`, `/family-divorce-lawyers-dubai`, `/debt-recovery-lawyers-dubai`, `/criminal-lawyers-dubai`
- [x] Phase 3 — existing visual identity reproduced (black `#050505`, gold `#C9A86A`, Instrument Serif + Barlow, glass cards, grain overlay, reveal animations with reduced-motion fallback)
- [x] Phase 4 — reusable template: minimal header (logo, phone, CTA), colour hero + compact two-column form, CTAs (consult / call / WhatsApp), counters, overview, photo bento service cards, audience strip, why Noura, scroll timeline, FAQ, final CTA + form, footer, privacy notice + disclaimer, mobile sticky bar. Team section removed at client request (not in brief).
- [x] Phase 5/6 — keyword-led copy per page (meta title/description, H1, H2s, intro, services, FAQs, alt text). No prices, success rates, awards or outcome promises
- [x] Phase 7 — real form pipeline: client + server validation, loading/success/error states, honeypot, time-to-submit check, per-IP rate limit, optional Turnstile, Resend email + optional webhook delivery. Success is shown only after delivery. Secrets server-side only
- [x] Phase 8 — centralised tracking (`src/scripts/tracking.ts`): `lead_submit_success`, `click_call`, `click_whatsapp`, `click_email`, `cta_click`; deduplicated per page; UTM + gclid/gbraid/wbraid captured first-party and attached to the lead only; no PII to dataLayer; GTM/GA4/Ads IDs configurable via env
- [x] Phase 9 — per-page title/description/canonical/Open Graph, one H1, `LegalService` + `Service` + `FAQPage` JSON-LD, lazy images below the fold, `robots.txt`, `sitemap.xml`, cache + security headers
- [x] Phase 10 — tests (see results below)
- [x] Phase 11 — preview deployment from Git; production untouched

## Pending
- [x] Client approval of the preview (2026-12-17)
- [x] Production release: `dpl_5mBUH31qhfGPA6fiNau2Zybf2Qda` from commit `20d58be`
- [ ] Connect the GitHub repo in Vercel → Settings → Git so pushes to `main` auto-deploy
- [x] Phone +971 52 339 2113 and WhatsApp (same number) supplied by client 2026-12-18; WhatsApp CTAs in header, hero, final section, mobile sticky bar and a floating desktop button
- [~] Email delivery via Resend — configured 2026-12-18 in Vercel (Production + Preview + Development): `RESEND_API_KEY`, `LEAD_TO_EMAIL` = the client's testing inbox, `LEAD_FROM_EMAIL` = `Noura Lawyers Leads <onboarding@resend.dev>`. Resend's shared test sender can only deliver to the Resend account owner's own address, so before launch: verify `nouralawyers.com` (or the firm's domain) in Resend and change `LEAD_FROM_EMAIL` to an address on it, and set `LEAD_TO_EMAIL` to the firm's intake inbox(es). Note: the key was first pasted as a variable *name* (a variable literally called `re_…`); that stray variable should be deleted in Vercel and the key rotated in Resend. End-to-end submission test: pending
- [ ] Tracking IDs (`PUBLIC_GTM_ID` or `PUBLIC_GA4_ID` + `PUBLIC_ADS_ID` + conversion labels)
- [ ] Confirm business details (phone, email, address, firm-name spelling) and the team members shown per page; headshots
- [ ] Final production domain → set `PUBLIC_SITE_URL` and update `public/robots.txt` sitemap line
- [x] Old services removed from the existing site; homepage boxes, Services dropdown and Services page now show the four Ads services and link to the landing pages (compiled bundle patched via `legacy/patch-bundle.py`; original kept in `legacy/original/`). Released to production `dpl_DxKTAKsq9itsgE8DLnCrNq7k1dZS` (commit `e57fe25`)

## Files created
`astro.config.mjs`, `package.json`, `package-lock.json`, `vercel.json`, `.env.example`, `.gitignore`, `README.md`, `api/lead.ts`, `src/layouts/LandingLayout.astro`, `src/components/landing/*` (Header, Footer, StickyBar, Hero, LeadForm, TrustBar, Intro, ServiceCards, Audiences, Why, Process, Lawyers, Faq, FinalCta, Section, Icon, LandingPage), `src/content/landing/*` (types, shared, real-estate, family-divorce, debt-recovery, criminal-defence, index), `src/pages/*.astro` (4), `src/pages/sitemap.xml.ts`, `src/scripts/*` (form, tracking, attribution, reveal), `src/styles/landing.css`, `public/robots.txt`, `public/favicon.svg`, `docs/DEV-CHECKLIST.md`, `AUDIT-AND-PLAN.md`, `ANALYSIS.md`

## Files modified
- Existing site files moved verbatim from the deploy root into `public/` (no content changes). `public/_redirects` kept (ignored by Vercel).
- `vercel.json` replaces the deployed `{"cleanUrls":true,"trailingSlash":false}` with the same settings plus the SPA fallback rewrite and headers.

## Technical decisions
- No source for the React SPA exists, so the minified bundle is untouched; landing pages are pre-rendered static HTML (Astro 7, Tailwind 4) served beside it from the same Vercel project.
- Vercel checks the filesystem before rewrites, so one catch-all rewrite `/(.*) → /` restores the SPA routes without shadowing landing pages, assets or `/api`. Under `cleanUrls` the destination must be `/`, not `/index.html` (that was the cause of the first two preview 404s).
- Canonical landing URLs have no trailing slash (matches existing `trailingSlash:false`); the `/slug/` form 308-redirects to the canonical.
- WhatsApp CTA renders only when a number is configured. "Free consultation" wording deliberately avoided (price claim).
- Team section lists names/roles already published on the existing site, with monogram avatars instead of the placeholder photo.

## Testing results
- Local Playwright sweep, 4 pages × 9 widths (375, 390, 430, 768, 820, 1024, 1280, 1440, 1920): no horizontal overflow, no broken images, exactly one H1, sticky bar visible below 1024px only, no console errors.
- Form flow (mocked API): validation messages, phone normalised to E.164, service auto-selected, attribution attached, `lead_submit_success` fired once, success panel shown; error path shows a recoverable message and no success; no PII in dataLayer; duplicate call clicks produce one event.
- `api/lead` unit tests: 503 when unconfigured, 405 on GET, honeypot and too-fast submissions silently dropped, 400 with field name on invalid phone/service/consent, 403 cross-origin, HTML-escaped email body, unknown attribution keys dropped, 429 after 5 requests per 10 min per IP, 502 when the provider fails.
- Vercel preview (`dpl_HU3z8KEcyboH4zLHu5d2odZ18UNX`, commit `dda0dd2`): landing pages 200 with correct metadata; `/about` and `/services/family-matrimonial` 200 (previously 404 in production); `/slug/` redirects; `/api/lead` live (405 on GET); `sitemap.xml` and `robots.txt` served; media served with cache headers.
- Production build: `astro build` completes in ~2 s locally and ~15 s on Vercel with no errors.

## Image delivery (2026-12-18)

`scripts/fetch-generated.mjs` now writes each generated image in three widths (full, 960, 480) as WebP q76 with a content hash in the file name (`fa-divorce.<hash>.960.webp`). `src/lib/img.ts` turns the manifest path into `src`/`srcset`/`sizes` at build time; the hero is preloaded with `imagesrcset`. `/media/generated/*` is served with a one-year immutable cache because the name changes whenever the image does. Reveal animations are gated behind an `html.js` class so images are never hidden when scripts fail, and the observers fire at 5–8% visibility.

## Deployment status
- Production: https://noura-lawyers.vercel.app — `dpl_CY1WATEpxQC7p8eGXTEEKHa6YTQD` (commit `288f4bf`, released 2026-12-17 after preview approval): cinematic Avelon-style redesign in colour, 59 Higgsfield-generated scenes fetched at build time (`scripts/fetch-generated.mjs`), two-column forms, Lucide icons, no menu, no team section. Vercel builds `main` to production automatically from GitHub. Earlier release `dpl_5mBUH31qhfGPA6fiNau2Zybf2Qda` (landing pages only) available for rollback. Verified live: `/about` 200, landing pages 200, `/api/lead` responding, sitemap served. Previous production `dpl_A9urhxkEhAVEHM5jxRpMuYsXdqe7` remains available for instant rollback.
- Preview: https://noura-lawyers-51uxgpcqr-virgoteam.vercel.app (behind Vercel Authentication; log in to the virgoteam Vercel account to view, or generate a share link from the deployment page).

## Required credentials (set in Vercel → Project → Settings → Environment Variables)
See `.env.example`. Minimum for launch: `RESEND_API_KEY`, `LEAD_FROM_EMAIL`, `LEAD_TO_EMAIL`, `PUBLIC_WHATSAPP_E164`, `PUBLIC_GTM_ID` (or GA4/Ads IDs + labels), `PUBLIC_SITE_URL`.

## Content sources
- Hero headlines, keywords, meta titles and CTAs: the client's Google Ads brief.
- Service descriptions, FAQs, audience and process copy: written for these pages from the brief; legal procedure statements kept general.
- Firm statements (Emirati-founded by Ms. Noura Almaazmi, established 2014, Business Bay office, rights of audience before all UAE courts, multicultural team, 20+ years of litigation experience, DIFC/DIAC/Dubai courts experience, dedicated Case Execution Department): taken from the existing website's own copy. The numeric stat tiles (20+ years, 8 cities, 4 practice areas, 100% confidential) were removed on 2026-12-18 at the client's request as unverified.

## Known limitations
- Form delivery is not yet verified end to end (no email provider configured). The form reports an error and shows phone/email fallback until it is.
- In-memory rate limiting is per function instance; add a Vercel Firewall rate-limit rule on `/api/lead` for stronger protection.
- Preview URLs require Vercel login (project deployment protection).
- Existing SPA still lacks a true 404 page (unknown URLs render the SPA shell), unchanged from before.
- Existing site changes are limited to what `legacy/patch-bundle.py` can do by string replacement on the compiled bundle; new layout classes are unavailable because the stylesheet is precompiled. A proper rebuild of the five legacy pages is recommended before any larger change.
