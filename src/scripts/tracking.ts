/**
 * Centralised conversion tracking. Pushes events to window.dataLayer (consumed by GTM
 * when configured) and, when gtag is loaded directly, fires GA4 events + Ads conversions.
 * Never includes names, phone numbers, emails or case details.
 */
declare global { interface Window { dataLayer: any[]; gtag?: (...a: any[]) => void; __NL_CFG?: any } }

const cfg = window.__NL_CFG || {};
const fired = new Set<string>();

export type EventName = 'lead_submit_success' | 'click_call' | 'click_whatsapp' | 'click_email' | 'cta_click' | 'lead_submit_error';

export function track(name: EventName, params: Record<string, string | number | boolean> = {}, once = true) {
  const key = `${name}:${params.location || ''}`;
  if (once && fired.has(key)) return;
  fired.add(key);
  const payload = { event: name, campaign: cfg.campaign, service: cfg.service, page_path: location.pathname, ...params };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, { campaign: cfg.campaign, service: cfg.service, ...params });
    const label = name === 'lead_submit_success' ? cfg.labels?.lead : name === 'click_call' ? cfg.labels?.call : name === 'click_whatsapp' ? cfg.labels?.whatsapp : '';
    if (cfg.ads && label) window.gtag('event', 'conversion', { send_to: `${cfg.ads}/${label}` });
  }
}

const map: Record<string, EventName> = { call: 'click_call', whatsapp: 'click_whatsapp', email: 'click_email' };

document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-track]');
  if (!el) return;
  const t = el.dataset.track || '';
  if (map[t]) track(map[t], { location: nearestSection(el) });
  else if (t.startsWith('cta-')) track('cta_click', { location: t.replace('cta-', '') }, false);
});

function nearestSection(el: HTMLElement) {
  const s = el.closest('section, header, footer, [role="region"]');
  return (s && (s.id || s.tagName.toLowerCase())) || 'page';
}

if (!cfg.gtm && !cfg.ga4 && !cfg.ads) {
  // Keep a visible breadcrumb in dev tools so configuration gaps are obvious during QA.
  console.info('[Noura tracking] No GTM/GA4/Ads IDs configured. Events are pushed to dataLayer only.');
}
