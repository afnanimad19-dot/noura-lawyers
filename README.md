# Noura Lawyers — website + Google Ads landing pages

- `public/` — the existing production website (compiled React SPA), served unchanged. Do not edit `public/assets/*`.
- `src/` — Astro source for the four Google Ads landing pages (`/real-estate-lawyers-dubai`, `/family-divorce-lawyers-dubai`, `/debt-recovery-lawyers-dubai`, `/criminal-lawyers-dubai`).
- `api/lead.ts` — Vercel serverless endpoint that validates and delivers consultation requests.
- `vercel.json` — routing: landing pages and static files first, then SPA fallback to `/index.html` for the existing site routes.
- `docs/DEV-CHECKLIST.md` — development status, credentials required, known limitations.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs dist/ (existing site + landing pages)
```

## Configuration

Copy `.env.example` to `.env` for local builds; on Vercel set the same variables under Project → Settings → Environment Variables. Secrets (Resend key, webhook secret, Turnstile secret) are server-only and never shipped to the browser.
