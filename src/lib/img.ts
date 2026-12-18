/**
 * Build-time helper that turns a manifest path like /media/generated/fa-divorce.webp into the
 * hashed, multi-width files written by scripts/fetch-generated.mjs. Falls back to the plain
 * path (no srcset) when the image was not generated, so pages still build.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Entry = { base: string; widths: number[]; width: number; height: number };
let out: Record<string, Entry> = {};
try {
  // Resolved from the project root: in the Vite SSR bundle import.meta.url no longer points at src/.
  out = JSON.parse(readFileSync(join(process.cwd(), 'src/content/landing/generated.out.json'), 'utf8'));
} catch {
  out = {};
}

export type Picture = { src: string; srcset?: string; sizes?: string; width?: number; height?: number };

export function picture(src: string, sizes: string): Picture {
  const m = src.match(/^\/media\/generated\/([a-z0-9-]+)\.webp$/);
  const e = m ? out[m[1]] : undefined;
  if (!e) return { src };
  const file = (w: number) => `/media/generated/${e.base}${w === e.width ? '' : '.' + w}.webp`;
  return {
    src: file(e.width),
    srcset: [...e.widths].sort((a, b) => a - b).map((w) => `${file(w)} ${w}w`).join(', '),
    sizes,
    width: e.width,
    height: e.height,
  };
}
