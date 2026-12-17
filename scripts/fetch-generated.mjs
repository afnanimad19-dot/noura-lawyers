/**
 * Downloads the generated scene images listed in src/content/landing/generated.json into
 * public/media/generated/ as compressed WebP, skipping files that already exist.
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
mkdirSync(outDir, { recursive: true });

let ok = 0, skipped = 0, failed = 0;
await Promise.all(Object.entries(manifest).map(async ([name, { url, width }]) => {
  const out = join(outDir, `${name}.webp`);
  if (existsSync(out)) { skipped++; return; }
  try {
    let res; for (let attempt = 1; attempt <= 3; attempt++) { try { res = await fetch(url, { signal: AbortSignal.timeout(60_000) }); if (res.ok) break; } catch (err) { if (attempt === 3) throw err; } }
    if (!res) throw new Error('no response');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const webp = await sharp(buf).resize({ width: width || 1600, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    writeFileSync(out, webp);
    ok++;
    console.log(`fetched ${name} (${(webp.length / 1024).toFixed(0)} KB, sha1 ${createHash('sha1').update(buf).digest('hex').slice(0, 8)})`);
  } catch (e) {
    failed++;
    // Fall back to an existing photo so the page never shows a broken image.
    try {
      const fb = join(root, 'public', manifest[name].fallback || '/media/home/lawyer-client.jpg');
      const webp = await sharp(readFileSync(fb)).resize({ width: width || 1600, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      writeFileSync(out, webp);
      console.warn(`fallback ${name}: ${e.message}`);
    } catch (e2) { console.warn(`skip ${name}: ${e.message}; fallback failed: ${e2.message}`); }
  }
}));
console.log(`generated images: ${ok} fetched, ${skipped} already present, ${failed} unavailable`);
