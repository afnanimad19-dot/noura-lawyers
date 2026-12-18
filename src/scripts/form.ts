import { getAttribution } from './attribution';
import { track } from './tracking';

const PHONE_RE = /^\+[1-9]\d{6,14}$/;           // E.164
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalisePhone(dial: string, raw: string) {
  let n = raw.replace(/[\s().-]/g, '');
  if (n.startsWith('00')) n = '+' + n.slice(2);
  if (n.startsWith('+')) return n;
  if (n.startsWith('0')) n = n.slice(1);
  return dial + n;
}

function setError(form: HTMLFormElement, field: string, msg: string) {
  const p = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
  const input = form.querySelector<HTMLElement>(`[name="${field}"]`);
  if (p) { p.textContent = msg; p.hidden = !msg; }
  if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function validate(form: HTMLFormElement) {
  const fd = new FormData(form);
  const errors: Record<string, string> = {};
  const name = String(fd.get('name') || '').trim();
  const phone = normalisePhone(String(fd.get('dial') || '+971'), String(fd.get('phone') || ''));
  const email = String(fd.get('email') || '').trim();
  if (name.length < 2) errors.name = 'Please enter your full name.';
  if (!PHONE_RE.test(phone)) errors.phone = 'Enter a valid phone number, e.g. 50 123 4567.';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
  if (!fd.get('contact')) errors.contact = 'Choose how you would like us to contact you.';
  if (!fd.get('consent')) errors.consent = 'Please confirm you agree to be contacted.';
  for (const f of ['name', 'phone', 'email', 'contact', 'consent']) setError(form, f, errors[f] || '');
  return { errors, phone, email, name, fd };
}

function status(form: HTMLFormElement, msg: string, kind: 'error' | 'info') {
  const el = form.querySelector<HTMLElement>('.form-status');
  if (!el) return;
  el.textContent = msg; el.hidden = !msg;
  el.className = `form-status font-body text-sm ${kind === 'error' ? 'text-red-300' : 'text-white/70'}`;
}

function busy(form: HTMLFormElement, on: boolean) {
  const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!btn) return;
  btn.disabled = on; btn.setAttribute('aria-busy', String(on));
  btn.querySelector<HTMLElement>('[data-spinner]')!.hidden = !on;
  btn.querySelector<HTMLElement>('[data-label]')!.textContent = on ? 'Sending…' : btn.querySelector<HTMLElement>('[data-label]')!.dataset.orig || '';
}

document.querySelectorAll<HTMLFormElement>('form.lead-form').forEach((form) => {
  const label = form.querySelector<HTMLElement>('[data-label]');
  if (label) label.dataset.orig = label.textContent || '';
  const ts = form.querySelector<HTMLInputElement>('[data-ts]');
  if (ts) ts.value = String(Date.now());

  // Clear an error as soon as the field changes.
  form.addEventListener('input', (e) => { const n = (e.target as HTMLInputElement).name; if (n) setError(form, n, ''); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status(form, '', 'info');
    const { errors, phone, email, name, fd } = validate(form);
    if (Object.keys(errors).length) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const attr = form.querySelector<HTMLInputElement>('[data-attribution]');
    if (attr) attr.value = JSON.stringify(getAttribution());

    const payload: Record<string, unknown> = {
      name, phone, email,
      service: fd.get('service'), page: fd.get('page'),
      contact: fd.get('contact'), consent: fd.get('consent') === 'yes',
      message: String(fd.get('message') || '').slice(0, 500),
      company: String(fd.get('company') || '').slice(0, 120),
      amount: String(fd.get('amount') || ''),
      website: fd.get('website') || '',            // honeypot
      ts: Number(fd.get('ts') || 0),
      attribution: getAttribution(),
      turnstile: fd.get('cf-turnstile-response') || '',
    };

    busy(form, true);
    try {
      const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        track('lead_submit_success', { location: form.closest('section')?.id || 'form' });
        const ok = form.parentElement?.querySelector<HTMLElement>('.form-success');
        const card = form.closest<HTMLElement>('[data-form-card]');
        const cardHeight = card?.offsetHeight || 0;
        form.hidden = true;
        card?.querySelector<HTMLElement>('[data-form-head]')?.setAttribute('hidden', '');
        if (ok) {
          const first = name.split(/\s+/)[0];
          const nameEl = ok.querySelector<HTMLElement>('[data-success-name]');
          if (nameEl && first) nameEl.textContent = `, ${first.charAt(0).toUpperCase()}${first.slice(1)}`;
          const channel = String(fd.get('contact') || '');
          const channelEl = ok.querySelector<HTMLElement>('[data-success-channel]');
          const pretty = /^\+971\d{9}$/.test(phone) ? phone.replace(/^(\+971)(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4') : phone;
          const channelText: Record<string, string> = { phone: `by phone on ${pretty}`, whatsapp: `on WhatsApp at ${pretty}`, email: `by email at ${email}` };
          if (channelEl && channelText[channel]) channelEl.textContent = channelText[channel];
          // Keep the card the same height on desktop so the hero does not jump; let it shrink on phones.
          if (card && window.matchMedia('(min-width: 1024px)').matches) { card.style.minHeight = `${cardHeight}px`; card.style.display = 'flex'; card.style.flexDirection = 'column'; }
          ok.classList.remove('hidden'); ok.style.display = 'flex';
          // Scroll the window only (never an ancestor section): an overflow-hidden ancestor would scroll internally and leave a gap.
          const anchor = card || ok;
          const top = anchor.getBoundingClientRect().top + window.scrollY - 96;
          if (anchor.getBoundingClientRect().top < 0 || anchor.getBoundingClientRect().top > window.innerHeight * 0.5) window.scrollTo({ top, behavior: 'smooth' });
          ok.focus({ preventScroll: true });
        }
        return;
      }
      const msg = data.code === 'NOT_CONFIGURED'
        ? `Our online form is temporarily unavailable. Please call us on ${form.dataset.phone || '+971 52 339 2113'} or email info@nouralawyers.com.`
        : data.code === 'RATE_LIMITED' ? 'Too many requests. Please try again in a few minutes or call us.'
        : data.code === 'VALIDATION' && data.field ? `Please check the ${data.field} field.`
        : 'We could not send your request just now. Please try again, or call us directly.';
      if (data.code === 'VALIDATION' && data.field) setError(form, data.field, data.message || 'Please check this field.');
      status(form, msg, 'error');
      track('lead_submit_error', { code: data.code || res.status }, false);
    } catch {
      status(form, 'A network error stopped your request from sending. Please check your connection and try again, or call us.', 'error');
      track('lead_submit_error', { code: 'network' }, false);
    } finally {
      busy(form, false);
    }
  });
});
