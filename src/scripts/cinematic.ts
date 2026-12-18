/** v2 interactions: parallax hero, counters, timeline, headline word reveal. Reduced-motion aware. */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mouse parallax (desktop, pointer:fine only)
if (!reduce && window.matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((scene) => {
    const layers = scene.querySelectorAll<HTMLElement>('.plx');
    scene.addEventListener('mousemove', (e) => {
      const r = scene.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width;
      const y = (e.clientY - r.top - r.height / 2) / r.height;
      layers.forEach((l) => { const d = Number(l.dataset.depth || 10); l.style.transform = `translate3d(${x * -d}px, ${y * -d}px, 0)`; });
    });
    scene.addEventListener('mouseleave', () => layers.forEach((l) => { l.style.transform = ''; }));
  });
}

// Headline word reveal + staggered delays
document.querySelectorAll<HTMLElement>('.words').forEach((el) => {
  if (el.dataset.split === 'done') return;
  const text = el.textContent || '';
  el.textContent = '';
  text.split(/(\s+)/).forEach((part, i) => {
    if (!part.trim()) { el.appendChild(document.createTextNode(' ')); return; }
    const s = document.createElement('span'); s.className = 'w'; s.textContent = part; s.style.transitionDelay = `${i * 45}ms`; el.appendChild(s);
  });
  el.dataset.split = 'done';
});

// Counters
function animateCount(el: HTMLElement) {
  const target = Number(el.dataset.count || 0); const suffix = el.dataset.suffix || ''; const dur = 1400; const start = performance.now();
  if (reduce) { el.textContent = target + suffix; return; }
  const step = (t: number) => { const k = Math.min(1, (t - start) / dur); const e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(target * e) + suffix; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// Timeline progress
function setupTimeline(tl: HTMLElement) {
  const bar = tl.querySelector<HTMLElement>('.tl-progress'); const items = tl.querySelectorAll<HTMLElement>('.tl-item');
  const update = () => {
    const r = tl.getBoundingClientRect(); const trigger = window.innerHeight * 0.55;
    const p = Math.max(0, Math.min(1, (trigger - r.top) / r.height));
    if (bar) bar.style.height = `${p * 100}%`;
    items.forEach((it, i) => it.classList.toggle('is-active', reduce || p >= i / Math.max(1, items.length - 1) - 0.06));
  };
  window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
}
document.querySelectorAll<HTMLElement>('[data-timeline]').forEach(setupTimeline);

// Shared observer for .words, .reveal-img, counters
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    const el = en.target as HTMLElement;
    el.classList.add('is-visible');
    if (el.dataset.count !== undefined) animateCount(el);
    io.unobserve(el);
  }
}, { threshold: 0.08, rootMargin: '0px 0px -2% 0px' });
document.querySelectorAll<HTMLElement>('.words, .reveal-img, [data-count]').forEach((el) => io.observe(el));
