/**
 * Captures campaign attribution (UTM + Google click IDs) on landing and keeps it
 * for the session so it can be attached to the lead payload. Stored first-party only.
 */
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid'] as const;
const STORE = 'nl_attr';

export interface Attribution { [k: string]: string | undefined; landing?: string; referrer?: string; ts?: string }

function read(): Attribution {
  try { return JSON.parse(sessionStorage.getItem(STORE) || '{}'); } catch { return {}; }
}

export function captureAttribution(): Attribution {
  const params = new URLSearchParams(location.search);
  const existing = read();
  const found: Attribution = {};
  for (const k of KEYS) { const v = params.get(k); if (v) found[k] = v.slice(0, 200); }
  // First-touch within the session wins; only overwrite when a new click ID arrives.
  const hasNewClick = !!(found.gclid || found.gbraid || found.wbraid);
  const merged: Attribution = hasNewClick || !existing.ts ? { ...existing, ...found } : { ...found, ...existing };
  if (!merged.landing) merged.landing = location.pathname;
  if (!merged.referrer && document.referrer) merged.referrer = document.referrer.slice(0, 300);
  if (!merged.ts) merged.ts = new Date().toISOString();
  try { sessionStorage.setItem(STORE, JSON.stringify(merged)); } catch { /* storage unavailable */ }
  return merged;
}

export function getAttribution(): Attribution { return read(); }

captureAttribution();
