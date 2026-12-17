# Noura Lawyers site — analysis of the uploaded Vercel package

## What the archive contains

The zip is a **compiled production build**, not source code. It is the `dist/` output of a Vite project:

| File | Role |
|---|---|
| `index.html` | Single entry page, loads fonts + one JS and one CSS bundle, mounts `<div id="root">` |
| `assets/index-CQYVqsuf.js` | 362 KB bundle: React, React Router, Framer Motion, and the whole app (last ~62 KB) |
| `assets/index-BESFtfor.css` | 25 KB compiled Tailwind CSS |
| `_redirects` | Netlify-style SPA fallback (`/* /index.html 200`). **Vercel ignores this file.** |
| `media/` | 6.6 MB of images and two hero videos (hero.mp4 3.6 MB, practice.mp4 2.6 MB) |

No `src/`, `package.json`, `vite.config`, `tailwind.config`, `.git`, or `vercel.json` were included.

## Stack (recovered from the bundle)

- **React 18** + **react-dom** (createRoot)
- **React Router** (BrowserRouter, `NavLink`, `useParams`, `Navigate`)
- **Framer Motion** (`motion.div`, `AnimatePresence`, `whileInView` reveals, reduced-motion aware)
- **Tailwind CSS** with custom theme: `gold` `#c9a86a`, `gold-soft` `#b2965e`, `ink` `#050505`, fonts `font-heading` = Instrument Serif (italic display), `font-body` = Barlow
- Google Fonts loaded from `fonts.googleapis.com`
- No backend, no analytics, no form service

## Routes and pages

| Route | Component | Notes |
|---|---|---|
| `/` | Home | Video hero (hero.mp4 with poster), stats (20+ years, 8 cities, 6 practice areas, 100% confidential), audience cards (individuals / entrepreneurs / corporates), values, services grid, consultation form, CTA |
| `/about` | About | Banner, mission/vision, culture paragraphs |
| `/services` | Services index | Grid of the 5 practice-area cards |
| `/services/:slug` | Service detail | Banner with breadcrumb, "Overview on …", "Why Noura Lawyers", accordion of sub-services, 3 related services, CTA. Unknown slug redirects to `/services` |
| `/experts` | Team | 20 people, all using `dummy-avatar.jpg` with a "placeholder avatars" notice |
| `/contact` | Contact | Address, phone, email, Google Maps embed, form |

Layout shell: fixed nav (Home, About Us, Services, Our Experts, Contact Us), footer with address, grain overlay + vignette, scroll-to-top on route change.

## The 5 existing services (data array `Pi` in the bundle)

Each service record has this shape, which the new landing pages should follow:

```
slug, title, short, tags[4], summary, image,
overviewHeading, overviewParas[], whyParas[], items[{title, body}]
```

1. `real-estate-construction` — Real Estate & Construction (6 sub-items)
2. `compensation-insurance` — Compensation & Insurance (6 sub-items)
3. `corporate-transactional` — Corporate & Transactional (7 sub-items)
4. `family-matrimonial` — Family, Matrimonial Law & Divorce Settlement (4 sub-items)
5. `intellectual-property` — IP Cases & IP Advisory (4 sub-items, overview is a placeholder)

The contact form's service dropdown lists those 5 plus "Dispute Resolution", which has no page.

## Firm facts baked into the site

- Name: Noura Lawyers / Noura Almeazmi Advocates & Legal Consultancy (Est. 2014; note spelling "Almeazmi" in hero vs "Almaazmi" on team page)
- Address: 1702, The Oberoi Centre, Al A'amal St, Business Bay, P.O. Box 414224, Dubai, UAE
- Phone: +971 4 241 3555 · Email: info@nouralawyers.com
- Cities strip: São Paulo, Madrid, Paris, Dubai, London, Cairo (and more)
- Footer tagline: "Abogados · Economistas · Consultores"

## Issues and gaps found

1. **Deep links 404 on Vercel.** `_redirects` is Netlify syntax. Without a rewrite, visiting `/about` or any `/services/...` URL directly (or refreshing) returns Vercel's 404. Added `vercel.json` with the SPA rewrite and cache headers.
2. **No source code.** To add 4 landing pages the app must be rebuilt as a source project (Vite + React + Tailwind + Framer Motion + React Router) and the content ported from the bundle. All copy, data, and component structure are recoverable from the bundle, so this is doable, but the original `src/` would be faster and exact.
3. **Contact form does not send anything.** On submit it validates, shows a success message, and resets. No email/API. Needs a form backend (e.g. Resend, Formspree, Web3Forms, or a Vercel serverless function) for leads from landing pages.
4. **Placeholder copy.** Roughly 20 sub-service bodies end with `[placeholder]`; IP overview is `[Placeholder — …]`; team uses dummy avatars.
5. **No SEO per route.** One global `<title>` and meta description for every page; no Open Graph tags, sitemap, robots, or favicon. Landing pages for ads will want per-page titles/descriptions.
6. **Heavy media.** Two MP4s total 6.2 MB and load on the home page; fine on desktop, worth a lighter mobile fallback.
7. **Google Fonts** are loaded from Google's CDN at runtime (external dependency; fine for Vercel).

## Verification done

Served the build locally with an SPA fallback and rendered `/`, `/services`, `/services/family-matrimonial`, `/experts`, `/contact`, `/about` in headless Chromium: all routes render, correct H1s, zero JS errors.

## Proposed plan for the next step

1. Recreate the source project from the bundle (or use the original `src/` if available).
2. Add the 4 new services to the data array and wire them into the services grid, nav mega-menu, and the contact form dropdown.
3. Build each as a conversion-focused landing page: hero with the service's value proposition, proof points, sub-services, FAQ, inline consultation form, sticky CTA (call / WhatsApp).
4. Add per-route SEO metadata and a form backend.
5. Deploy to Vercel from a Git repo (or `vercel --prod`), keeping `vercel.json`.
