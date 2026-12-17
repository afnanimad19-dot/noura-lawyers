import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Site URL used for canonical/OG/sitemap. Override with PUBLIC_SITE_URL once the
// production domain is confirmed (e.g. https://www.nouralawyers.com).
const site = process.env.PUBLIC_SITE_URL || 'https://noura-lawyers.vercel.app';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'auto' },
  compressHTML: true,
  vite: { plugins: [tailwindcss()] },
});
