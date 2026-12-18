/**
 * Downloads the generated scene images listed in src/content/landing/generated.json into
 * public/media/generated/ as compressed WebP in three widths (full, 960, 480), named with a
 * content hash so they can be cached immutably. Writes src/content/landing/generated.out.json
 * (gitignored) which src/lib/img.ts reads at build time to emit src/srcset.
 * Runs before `astro build` (see package.json). Network failures never fail the build:
 * the pages fall back to the existing photography for any image that is missing.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'src/content/landing/generated.json'), 'utf8'));
const outDir = join(root, 'public/media/generated');
const outManifestPath = join(root, 'src/content/landing/generated.out.json');
mkdirSync(outDir, { recursive: true });

let prev = {};
try { prev = JSON.parse(readFileSync(outManifestPath, 'utf8')); } catch { /* first run */ }
const out = {};
const VARIANTS = [960, 480];
const QUALITY = 76;

async function fetchWithRetry(url) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (err) { lastErr = err; }
    await new Promise((r) => setTimeout(r, attempt * 1500));
  }
  throw lastErr || new Error('no response');
}

async function encode(name, hash, buf, maxWidth) {
  const img = sharp(buf);
  const meta = await img.metadata();
  const width = Math.min(maxWidth, meta.width || maxWidth);
  const height = Math.round(width * ((meta.height || 9) / (meta.width || 16)));
  const widths = [width, ...VARIANTS.filter((w) => w < width)];
  const base = `${name}.${hash}`;
  let fullBytes = 0;
  for (const w of widths) {
    const file = join(outDir, `${base}${w === width ? '' : '.' + w}.webp`);
    if (existsSync(file)) continue;
    const webp = await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY }).toBuffer();
    writeFileSync(file, webp);
    if (w === width) fullBytes = webp.length;
  }
  return { base, widths, width, height, fullBytes };
}

let ok = 0, skipped = 0, failed = 0;
await Promise.all(Object.entries(manifest).map(async ([name, { url, width, fallback }]) => {
  const maxWidth = width || 1600;
  const p = prev[name];
  if (p && p.url === url && !p.base.includes('.fb') && p.widths?.every((w) => existsSync(join(outDir, `${p.base}${w === p.width ? '' : '.' + w}.webp`)))) {
    out[name] = p; skipped++; return;
  }
  try {
    const buf = await fetchWithRetry(url);
    const hash = createHash('sha1').update(buf).digest('hex').slice(0, 8);
    const e = await encode(name, hash, buf, maxWidth);
    out[name] = { url, ...e };
    ok++;
    console.log(`fetched ${name} (${(e.fullBytes / 1024).toFixed(0)} KB @${e.width}w, ${e.widths.length} sizes, ${hash})`);
  } catch (e) {
    failed++;
    // Fall back to an existing photo so the page never shows a broken image.
    try {
      const fb = readFileSync(join(root, 'public', fallback || '/media/home/lawyer-client.jpg'));
      const hash = 'fb' + createHash('sha1').update(fb).digest('hex').slice(0, 6);
      out[name] = { url, ...(await encode(name, hash, fb, maxWidth)) };
      console.warn(`fallback ${name}: ${e.message}`);
    } catch (e2) { console.warn(`skip ${name}: ${e.message}; fallback failed: ${e2.message}`); }
  }
}));
for (const e of Object.values(out)) delete e.fullBytes;
writeFileSync(outManifestPath, JSON.stringify(out, null, 1) + '\n');
console.log(`generated images: ${ok} fetched, ${skipped} already present, ${failed} unavailable`);
