import type { APIRoute } from 'astro';
import { landingNav } from '../content/landing/shared';
export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() || 'https://noura-lawyers.vercel.app').replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const urls = ['/', '/about', '/services', '/experts', '/contact', ...landingNav.map((n) => n.href)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schema/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u === '/' ? '' : u}</loc><lastmod>${today}</lastmod><changefreq>${u.includes('lawyers-dubai') ? 'weekly' : 'monthly'}</changefreq><priority>${u === '/' ? '1.0' : u.includes('lawyers-dubai') ? '0.9' : '0.6'}</priority></url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
