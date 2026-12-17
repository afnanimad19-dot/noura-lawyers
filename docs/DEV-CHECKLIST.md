# Development Checklist — Noura Lawyers landing pages

Updated: 2026-12-17

## Completed
- [x] Phase 1 technical audit of uploaded build and Vercel project (see AUDIT-AND-PLAN.md)
- [x] Confirmed production bug: deep links 404 (no SPA rewrite)
- [x] Proposed architecture and file layout

## Pending (blocked on approval / inputs)
- [ ] Approval of approach
- [ ] GitHub repo creation and Vercel connection
- [ ] WhatsApp number, verified business details, lawyer profiles
- [ ] Email provider key for lead delivery
- [ ] Tracking IDs (GTM / GA4 / Ads conversion)
- [ ] Phases 2–11

## Files created
- ANALYSIS.md, AUDIT-AND-PLAN.md, docs/DEV-CHECKLIST.md, vercel.json (local only, not deployed)

## Files modified
- none in production

## Technical decisions
- Do not edit the minified bundle; add static pre-rendered landing pages beside the SPA
- Astro + Tailwind with existing design tokens; vanilla JS islands only
- Vercel serverless `api/lead` for form delivery; no secrets in frontend
- Canonical landing URLs without trailing slash (matches existing `trailingSlash:false`)

## Testing results
- Local render of existing build: all 6 routes OK, 0 JS errors (SPA fallback server)

## Deployment status
- Production untouched. Latest prod deployment dpl_A9urhxkEhAVEHM5jxRpMuYsXdqe7 (drag-and-drop)

## Required credentials
- Email provider API key (Resend recommended) — pending
- GTM container ID / GA4 ID / Ads conversion ID+label — pending
- Cloudflare Turnstile keys (optional, stronger spam protection) — pending

## Known limitations
- Existing site services cannot be edited without original source
- Preview deployments are behind Vercel Authentication; share links or Vercel login needed to review
