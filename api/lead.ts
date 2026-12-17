import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Consultation lead endpoint.
 * Delivery: Resend (RESEND_API_KEY + LEAD_TO_EMAIL + LEAD_FROM_EMAIL) and/or a webhook (LEAD_WEBHOOK_URL).
 * Spam: honeypot, minimum time-to-submit, per-IP rate limit, optional Cloudflare Turnstile (TURNSTILE_SECRET_KEY).
 * Never returns ok:true unless at least one delivery channel succeeded.
 */

const SERVICES = new Set([
  'Real Estate & Property Disputes',
  'Family & Divorce Law',
  'Debt Recovery & Financial Disputes',
  'Criminal Defence',
]);
const CONTACT = new Set(['phone', 'whatsapp', 'email']);
const AMOUNTS = new Set(['', 'under-100k', '100k-500k', '500k-1m', '1m-5m', 'over-5m']);
const PHONE_RE = /^\+[1-9]\d{6,14}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_FILL_MS = 3000;

// Best-effort rate limit (per warm function instance). Pair with Vercel Firewall rules for stronger limits.
const hits = new Map<string, number[]>();
function rateLimited(ip: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > limit;
}

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, code: 'METHOD' }); }

  // Same-origin only.
  const origin = String(req.headers.origin || '');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  if (origin && host && !origin.endsWith(host)) return res.status(403).json({ ok: false, code: 'ORIGIN' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ ok: false, code: 'RATE_LIMITED' });

  const b = (typeof req.body === 'string' ? safeJson(req.body) : req.body) || {};
  if (JSON.stringify(b).length > 8000) return res.status(413).json({ ok: false, code: 'TOO_LARGE' });

  // Honeypot + timing: respond as if accepted so bots learn nothing, but deliver nothing.
  if (clean(b.website, 50)) return res.status(200).json({ ok: true, id: 'ignored' });
  const ts = Number(b.ts || 0);
  if (!ts || Date.now() - ts < MIN_FILL_MS) return res.status(200).json({ ok: true, id: 'ignored' });

  const name = clean(b.name, 80);
  const phone = clean(b.phone, 20).replace(/[\s().-]/g, '');
  const email = clean(b.email, 120).toLowerCase();
  const service = clean(b.service, 60);
  const contact = clean(b.contact, 20);
  const page = clean(b.page, 80);
  const message = clean(b.message, 500);
  const company = clean(b.company, 120);
  const amount = clean(b.amount, 20);
  const consent = b.consent === true;

  const fail = (field: string, message: string) => res.status(400).json({ ok: false, code: 'VALIDATION', field, message });
  if (name.length < 2) return fail('name', 'Please enter your full name.');
  if (!PHONE_RE.test(phone)) return fail('phone', 'Enter a valid phone number including country code.');
  if (!EMAIL_RE.test(email)) return fail('email', 'Enter a valid email address.');
  if (!SERVICES.has(service)) return fail('service', 'Unknown service.');
  if (!CONTACT.has(contact)) return fail('contact', 'Choose a contact method.');
  if (!AMOUNTS.has(amount)) return fail('amount', 'Invalid amount range.');
  if (!consent) return fail('consent', 'Consent is required.');

  // Optional Turnstile verification.
  if (process.env.TURNSTILE_SECRET_KEY) {
    const token = clean(b.turnstile, 2048);
    const ok = token && (await verifyTurnstile(token, ip));
    if (!ok) return res.status(400).json({ ok: false, code: 'CAPTCHA' });
  }

  const attribution = sanitizeAttribution(b.attribution);
  const lead = { name, phone, email, service, contact, page, message, company, amount, attribution, receivedAt: new Date().toISOString(), ip };

  const results = await Promise.allSettled([sendEmail(lead), sendWebhook(lead)]);
  const delivered = results.filter((r) => r.status === 'fulfilled' && r.value === true).length;
  const configured = results.filter((r) => r.status === 'fulfilled' && r.value !== null).length + results.filter((r) => r.status === 'rejected').length;

  if (!configured) return res.status(503).json({ ok: false, code: 'NOT_CONFIGURED' });
  if (!delivered) {
    console.error('[lead] delivery failed', results.map((r) => (r.status === 'rejected' ? String(r.reason) : r.value)));
    return res.status(502).json({ ok: false, code: 'DELIVERY' });
  }
  return res.status(200).json({ ok: true });
}

function safeJson(s: string) { try { return JSON.parse(s); } catch { return null; } }

function sanitizeAttribution(a: unknown) {
  const out: Record<string, string> = {};
  if (!a || typeof a !== 'object') return out;
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'landing', 'referrer', 'ts']) {
    const v = (a as any)[k]; if (typeof v === 'string' && v) out[k] = v.slice(0, 300);
  }
  return out;
}

async function verifyTurnstile(token: string, ip: string) {
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
  });
  const d: any = await r.json().catch(() => ({}));
  return !!d.success;
}

type Lead = { name: string; phone: string; email: string; service: string; contact: string; page: string; message: string; company: string; amount: string; attribution: Record<string, string>; receivedAt: string; ip: string };

/** Returns true (sent), false (failed) or null (not configured). */
async function sendEmail(l: Lead): Promise<boolean | null> {
  const key = process.env.RESEND_API_KEY, to = process.env.LEAD_TO_EMAIL, from = process.env.LEAD_FROM_EMAIL;
  if (!key || !to || !from) return null;
  const rows: [string, string][] = [
    ['Name', l.name], ['Phone', l.phone], ['Email', l.email], ['Preferred contact', l.contact],
    ['Service', l.service], ['Landing page', l.page],
    ...(l.company ? [['Company', l.company] as [string, string]] : []),
    ...(l.amount ? [['Outstanding amount', l.amount] as [string, string]] : []),
    ...(l.message ? [['Summary', l.message] as [string, string]] : []),
    ['Received', l.receivedAt],
  ];
  const attr = Object.entries(l.attribution).map(([k, v]) => `${k}: ${v}`).join('\n') || 'none';
  const html = `<h2 style="font-family:Georgia,serif">New consultation request — ${esc(l.service)}</h2>
<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="color:#666;border-bottom:1px solid #eee"><b>${esc(k)}</b></td><td style="border-bottom:1px solid #eee">${esc(v)}</td></tr>`).join('')}</table>
<p style="font-family:Arial,sans-serif;font-size:12px;color:#888;white-space:pre-line">Campaign attribution:\n${esc(attr)}</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nCampaign attribution:\n${attr}`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from, to: to.split(',').map((s) => s.trim()).filter(Boolean),
      cc: (process.env.LEAD_CC_EMAIL || '').split(',').map((s) => s.trim()).filter(Boolean),
      reply_to: l.email,
      subject: `New ${l.service} enquiry — ${l.name}`,
      html, text,
    }),
  });
  if (!r.ok) { console.error('[lead] resend', r.status, await r.text().catch(() => '')); return false; }
  return true;
}

async function sendWebhook(l: Lead): Promise<boolean | null> {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return null;
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(process.env.LEAD_WEBHOOK_SECRET ? { 'X-Lead-Secret': process.env.LEAD_WEBHOOK_SECRET } : {}) },
    body: JSON.stringify({ ...l, ip: undefined }),
  });
  return r.ok;
}
