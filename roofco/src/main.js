import '@fontsource/caveat/500.css';
import '@fontsource/caveat/600.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import rough from 'roughjs';

gsap.registerPlugin(ScrollTrigger, SplitText);

const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('static');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const INK = '#0d0d0d';
const PAPER = '#f9f4f1';
const LINE = '#bfb6ae';
const rnd = () => Math.floor(Math.random() * 2 ** 31);

/* design unit from the real content width (100vw would include the scrollbar) */
const setVw = () => document.documentElement.style.setProperty('--vw', `${document.documentElement.clientWidth}px`);
setVw();
addEventListener('resize', setVw);

/* play a paused tween once when its trigger scrolls in (never once:true) */
function onView(trigger, tween, start = 'top 85%') {
  tween.pause();
  let played = false;
  ScrollTrigger.create({ trigger, start, onEnter: () => { if (!played) { played = true; tween.play(); } } });
  return tween;
}

/* ───────── smooth scroll ───────── */
const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduce });
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  lenis.scrollTo(target, { duration: 1.3 });
}));

/* ───────── rough helpers ───────── */
function svgLayer(el, cls = 'sk') {
  let s = el.querySelector(`:scope > svg.${cls}`);
  if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); el.prepend(s); }
  s.innerHTML = '';
  return s;
}
const pill = (w, h, p = 2) => {
  const r = (h - p * 2) / 2;
  return `M${p + r} ${p} L${w - p - r} ${p} A${r} ${r} 0 0 1 ${w - p - r} ${h - p} L${p + r} ${h - p} A${r} ${r} 0 0 1 ${p + r} ${p} Z`;
};
const starPts = (cx, cy, R, r, n, rot = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => {
  const a = rot + (i * Math.PI) / n, rr = i % 2 ? r : R;
  return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
});

/* draw (or re-draw) a sketched shape for one element */
function sketch(el, opts = {}) {
  const kind = el.dataset.sketch;
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return;
  const s = svgLayer(el);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const rc = rough.svg(s);
  const seed = opts.seed ?? rnd();
  const hot = opts.hot;
  let node;
  if (kind === 'dot' || kind === 'dot-inv') {
    const inContact = el.closest('.contact');
    const fill = kind === 'dot-inv' ? '#333' : inContact ? '#e3ddd7' : INK;
    node = rc.circle(w / 2, h / 2, Math.min(w, h) - 4, { seed, roughness: 1.6, stroke: fill === INK ? INK : '#a9a19a', strokeWidth: 1.1, fill, fillStyle: hot && fill === INK ? 'cross-hatch' : 'solid', fillWeight: 2, hachureGap: 4 });
  }
  if (node) s.appendChild(node);
}

/* hover "boil": the hand-drawn line re-sketches itself a few times a second */
function boilOnHover(el, redraw) {
  let id = 0;
  el.addEventListener('pointerenter', () => { redraw(true); clearInterval(id); id = setInterval(() => redraw(true), 130); });
  el.addEventListener('pointerleave', () => { clearInterval(id); redraw(false); });
  el.addEventListener('focus', () => redraw(true));
  el.addEventListener('blur', () => redraw(false));
}

/* buttons keep the design's clean pill; on hover a pencil circle is drawn around them */
function ringButton(btn) {
  let wait = 0, loop = 0, tween;
  const draw = (animate) => {
    const s = svgLayer(btn, 'sk');
    s.classList.add('sk--ring');
    const r = s.getBoundingClientRect();
    const W = r.width, H = r.height;
    if (!W || !H) return;
    s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rc = rough.svg(s);
    // two loose loops, like circling something with a pencil
    s.appendChild(rc.ellipse(W / 2, H / 2, W - 8, H - 6, { roughness: 1.6, bowing: 2, stroke: INK, strokeWidth: 1.6, curveStepCount: 14, seed: rnd(), disableMultiStroke: true }));
    s.appendChild(rc.ellipse(W / 2 + 3, H / 2 - 1, W - 18, H - 12, { roughness: 1.4, bowing: 1.5, stroke: INK, strokeWidth: 1.1, curveStepCount: 14, seed: rnd(), disableMultiStroke: true }));
    if (animate) {
      const ps = $$('path', s);
      ps.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
      tween = gsap.to(ps, { strokeDashoffset: 0, duration: 0.45, stagger: 0.12, ease: 'power2.out' });
    }
  };
  btn.addEventListener('pointerenter', () => {
    clearTimeout(wait); clearInterval(loop); tween?.kill();
    const old = btn.querySelector('.sk--ring');
    if (old) gsap.killTweensOf(old), gsap.set(old, { opacity: 1 });
    draw(true);
    wait = setTimeout(() => { loop = setInterval(() => draw(false), 170); }, 650);
  });
  btn.addEventListener('pointerleave', () => {
    clearTimeout(wait); clearInterval(loop); tween?.kill();
    const s = btn.querySelector('.sk--ring');
    if (s) gsap.to(s, { opacity: 0, duration: 0.25, onComplete: () => { s.innerHTML = ''; gsap.set(s, { opacity: 1 }); } });
  });
}
if (!reduce) $$('.btn').forEach(ringButton);

const sketched = $$('[data-sketch]');
const drawSketches = () => sketched.forEach((el) => sketch(el, { seed: Number(el.dataset.seed ||= rnd()) }));
sketched.forEach((el) => {
  const host = el.closest('.svc, .contact') || el;
  if (reduce) return;
  boilOnHover(host, (hot) => sketch(el, { hot, seed: hot ? rnd() : Number(el.dataset.seed) }));
});

/* grid edges: wobbly pencil lines instead of CSS borders */
function drawEdges(el) {
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return [];
  const s = svgLayer(el, 'edges');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const rc = rough.svg(s);
  const dark = el.hasAttribute('data-dark');
  const o = { roughness: 0.9, bowing: 0.6, stroke: dark ? '#3c3a38' : LINE, strokeWidth: 1.15, seed: Number(el.dataset.seed ||= rnd()) };
  const edges = (el.dataset.edges || '').split(' ');
  const lines = { t: [0, 0.5, w, 0.5], b: [0, h - 0.5, w, h - 0.5], l: [0.5, 0, 0.5, h], r: [w - 0.5, 0, w - 0.5, h] };
  edges.forEach((e) => { if (lines[e]) s.appendChild(rc.line(...lines[e], o)); });
  return $$('path', s);
}
function drawLabelLines() {
  $$('.label-line:not(.label-line--top)').forEach((el) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    const s = svgLayer(el, 'edges');
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.appendChild(rough.svg(s).line(0, h / 2, w, h / 2, { roughness: 0.9, bowing: 0.5, stroke: LINE, strokeWidth: 1.15, seed: 11 }));
  });
}

/* badge star + rating stars */
function drawBadge() {
  const s = $('.badge__star');
  s.innerHTML = '';
  s.appendChild(rough.svg(s).polygon(starPts(100, 100, 98, 66, 11, -0.3), { seed: 5, roughness: 1.5, stroke: INK, strokeWidth: 1.4, fill: INK, fillStyle: 'solid' }));
}
function drawStars() {
  const s = $('.stars svg');
  s.innerHTML = '';
  const rc = rough.svg(s);
  for (let i = 0; i < 5; i++) s.appendChild(rc.polygon(starPts(11 + i * 31, 11, 11, 4.6, 5), { seed: 20 + i, roughness: 0.9, stroke: INK, strokeWidth: 1, fill: INK, fillStyle: i === 4 ? 'hachure' : 'solid', hachureGap: 2.2 }));
}
function drawStepOutlines() {
  $$('.step').forEach((st, i) => {
    const s = st.querySelector('.step__sk');
    const w = st.offsetWidth, h = st.offsetHeight;
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.innerHTML = '';
    s.appendChild(rough.svg(s).rectangle(1.5, 1.5, w - 3, h - 3, { seed: 40 + i, roughness: 1, bowing: 0.8, stroke: LINE, strokeWidth: 1.2 }));
  });
}
function drawTear() {
  const p = $('.foot__tear path');
  let d = 'M0 40 L0 22';
  for (let x = 0; x <= 1440; x += 12 + Math.random() * 18) d += ` L${x.toFixed(1)} ${(8 + Math.random() * 14).toFixed(1)}`;
  p.setAttribute('d', `${d} L1440 18 L1440 40 Z`);
}
function drawBar() {
  const bar = $('.bar');
  const s = svgLayer(bar);
  const w = bar.offsetWidth, h = bar.offsetHeight;
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  s.appendChild(rough.svg(s).rectangle(2, 2, w - 4, h - 4, { seed: 9, roughness: 1.2, stroke: INK, strokeWidth: 1.3, fill: PAPER, fillStyle: 'solid' }));
}

const edgeEls = $$('[data-edges]');
let edgePaths = [];
function drawAll() {
  edgePaths = edgeEls.flatMap(drawEdges);
  drawLabelLines();
  drawSketches();
  drawStepOutlines();
  drawBar();
}
drawBadge();
drawStars();
drawTear();

/* ───────── pencil cursor + click doodles ───────── */
if (fine && !reduce) {
  const pencil = $('.pencil');
  const px = gsap.quickTo(pencil, 'x', { duration: 0.18, ease: 'power3' });
  const py = gsap.quickTo(pencil, 'y', { duration: 0.18, ease: 'power3' });
  addEventListener('pointermove', (e) => { px(e.clientX); py(e.clientY); });
  addEventListener('pointerdown', () => pencil.classList.add('is-press'));
  addEventListener('pointerup', () => pencil.classList.remove('is-press'));
  $$('a, button, .step').forEach((el) => {
    el.addEventListener('pointerenter', () => pencil.classList.add('is-link'));
    el.addEventListener('pointerleave', () => pencil.classList.remove('is-link'));
  });
  /* click anywhere that isn't a control: a little doodle appears and fades */
  const doodles = [
    (rc) => rc.polygon(starPts(30, 30, 26, 11, 5), { roughness: 1.4, stroke: INK, strokeWidth: 1.6, fill: INK, fillStyle: 'hachure', hachureGap: 3 }),
    (rc) => rc.path('M30 52C10 38 4 26 10 16c6-9 16-8 20 2 4-10 14-11 20-2 6 10 0 22-20 36z', { roughness: 1.2, stroke: INK, strokeWidth: 1.6, fill: INK, fillStyle: 'zigzag', hachureGap: 3 }),
    (rc) => rc.path('M30 30m-3 0a3 3 0 1 1 6 0a8 8 0 1 1-16 0a13 13 0 1 1 26 0a18 18 0 1 1-36 0', { roughness: 0.8, stroke: INK, strokeWidth: 1.6 }),
    (rc) => rc.path('M8 40L24 8 34 32 52 12', { roughness: 1.5, stroke: INK, strokeWidth: 2 }),
  ];
  let dIdx = 0;
  addEventListener('click', (e) => {
    if (e.target.closest('a, button, .step')) return;
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 60 60');
    Object.assign(s.style, { position: 'fixed', left: `${e.clientX - 30}px`, top: `${e.clientY - 30}px`, width: '60px', height: '60px', zIndex: 90, pointerEvents: 'none', overflow: 'visible' });
    s.appendChild(doodles[dIdx++ % doodles.length](rough.svg(s)));
    document.body.appendChild(s);
    gsap.timeline({ onComplete: () => s.remove() })
      .from(s, { scale: 0, rotate: gsap.utils.random(-40, 40), duration: 0.45, ease: 'back.out(2.5)' })
      .to(s, { y: -30, opacity: 0, duration: 0.8, ease: 'power2.in' }, 0.7);
  });
}

/* ───────── boiling illustrations (wobble like animated pencil art) ───────── */
if (!reduce) {
  $$('[data-boil]').forEach((fig) => {
    const img = $('img', fig);
    let id = 0, k = 0;
    fig.addEventListener('pointerenter', () => { clearInterval(id); id = setInterval(() => { img.style.filter = `url(#boil${k++ % 3})`; }, 120); });
    fig.addEventListener('pointerleave', () => { clearInterval(id); img.style.filter = ''; });
    if (fine) {
      const rx = gsap.quickTo(img, 'rotation', { duration: 0.8, ease: 'power3' });
      const tx = gsap.quickTo(img, 'x', { duration: 0.8, ease: 'power3' });
      const ty = gsap.quickTo(img, 'y', { duration: 0.8, ease: 'power3' });
      fig.addEventListener('pointermove', (e) => {
        const r = fig.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        rx(nx * 3); tx(nx * 14); ty(ny * 10);
      });
      fig.addEventListener('pointerleave', () => { rx(0); tx(0); ty(0); });
    }
  });
}

/* ───────── steps: hover, focus or tap to flip a card to ink ───────── */
const steps = $$('.step');
const activate = (st, e) => {
  if (e && e.clientX) {
    const r = st.getBoundingClientRect();
    st.style.setProperty('--cx', `${e.clientX - r.left}px`);
    st.style.setProperty('--cy', `${e.clientY - r.top}px`);
  }
  steps.forEach((s) => s.classList.toggle('is-active', s === st));
};
steps.forEach((st) => {
  st.addEventListener('pointerenter', (e) => fine && activate(st, e));
  st.addEventListener('click', (e) => activate(st, e));
  st.addEventListener('focus', () => activate(st));
});

/* ───────── reviews slider ───────── */
const quotes = $$('.quote');
let qi = 0, qTimer = 0;
function showQuote(n) {
  const prev = quotes[qi];
  qi = (n + quotes.length) % quotes.length;
  const next = quotes[qi];
  if (prev === next) return;
  if (reduce) { prev.classList.remove('is-on'); next.classList.add('is-on'); return; }
  gsap.timeline()
    .to(prev, { opacity: 0, y: -16, rotate: -1.5, duration: 0.35, ease: 'power2.in', onComplete: () => { prev.classList.remove('is-on'); gsap.set(prev, { clearProps: 'all' }); } })
    .add(() => next.classList.add('is-on'))
    .fromTo(next, { opacity: 0, y: 20, rotate: 1.5 }, { opacity: 1, y: 0, rotate: 0, duration: 0.6, ease: 'back.out(1.6)', clearProps: 'transform' });
}
const autoQuote = () => { clearInterval(qTimer); if (!reduce) qTimer = setInterval(() => showQuote(qi + 1), 6500); };
$$('.arrow').forEach((b) => b.addEventListener('click', () => { showQuote(qi + Number(b.dataset.dir)); autoQuote(); }));
autoQuote();

/* ───────── sticky mini bar ───────── */
const bar = $('.bar');
lenis.on('scroll', ({ scroll }) => bar.classList.toggle('is-on', scroll > innerHeight * 0.6));

/* ───────── badge: slow spin, playful kick on hover ───────── */
if (!reduce) {
  const spin = gsap.to('.badge__star', { rotate: 360, duration: 40, repeat: -1, ease: 'none' });
  $('.badge').addEventListener('pointerenter', () => { gsap.to(spin, { timeScale: 14, duration: 0.3 }); gsap.to('.badge__txt', { scale: 1.12, duration: 0.4, ease: 'back.out(3)' }); });
  $('.badge').addEventListener('pointerleave', () => { gsap.to(spin, { timeScale: 1, duration: 1.2 }); gsap.to('.badge__txt', { scale: 1, duration: 0.4 }); });
  gsap.to('.foot__art img', { y: -6, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: -1 });
}

/* ───────── draw-on helpers ───────── */
function drawOn(paths, opts = {}) {
  paths.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
  return gsap.to(paths, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', stagger: 0.04, ...opts });
}
const writeOn = (el) => gsap.fromTo(el, { clipPath: 'inset(-20% 100% -20% -20%)' }, { clipPath: 'inset(-20% -40% -20% -20%)', duration: 1.1, ease: 'steps(18)' });

/* ───────── motion (after fonts so lines measure right) ───────── */
document.fonts.ready.then(() => {
  drawAll();
  if (reduce) { ScrollTrigger.refresh(); return; }

  /* pencil lines draw themselves as each section arrives */
  edgeEls.forEach((el) => {
    const ps = $$('svg.edges path', el);
    if (ps.length) onView(el, drawOn(ps, { duration: 1.4 }), 'top 92%');
  });
  $$('.label-line:not(.label-line--top)').forEach((el) => onView(el, drawOn($$('svg.edges path', el), { duration: 1.4 }), 'top 92%'));

  /* hero entrance */
  const heroLines = $$('.hero__title .ln');
  const tl = gsap.timeline({ delay: 0.15 });
  tl.from('.head__logo', { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power2.inOut' })
    .from('.head__brand .tiny-caps', { opacity: 0, y: 10, duration: 0.6 }, 0.6)
    .from('.head__lede, .head__contact li', { opacity: 0, y: 18, stagger: 0.08, duration: 0.7, ease: 'power3.out' }, 0.3)
    .from('.badge', { scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.8)' }, 0.5)
    .from(heroLines, { yPercent: 105, rotate: 2, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out' }, 0.45)
    .add(drawOn($$('.hero__scribble path'), { duration: 0.8 }), 1.0)
    .from('.hero__para', { opacity: 0, y: 16, duration: 0.7 }, 1.0)
    .from('.hero__cta .btn', { scale: 0.6, opacity: 0, rotate: -6, stagger: 0.1, duration: 0.7, ease: 'back.out(2)', clearProps: 'all' }, 1.15)
    .from('.hero__art img', { clipPath: 'inset(0 0 100% 0)', y: 30, duration: 1.3, ease: 'power3.inOut' }, 0.4)
    .add(writeOn('.note--hero'), 1.7)
    .add(drawOn($$('.note--hero path'), { duration: 0.6 }), 2.2);

  /* section headings rise line by line */
  $$('[data-lines]').forEach((h) => {
    const s = SplitText.create(h, { type: 'lines', mask: 'lines' });
    onView(h, gsap.from(s.lines, { yPercent: 105, duration: 1, ease: 'expo.out', stagger: 0.09 }));
  });

  /* services: icons stamp in */
  onView('.svc-row', gsap.from('.svc__ic', { scale: 0, rotate: -90, duration: 0.8, stagger: 0.1, ease: 'back.out(2.2)', clearProps: 'scale,rotate' }), 'top 85%');
  onView('.svc-row', gsap.from('.svc__name', { opacity: 0, y: 14, duration: 0.6, stagger: 0.1, delay: 0.25 }), 'top 85%');

  /* stats: count up and circle the 20+ */
  $$('[data-count]').forEach((n) => {
    const o = { v: 0 }, end = Number(n.dataset.count);
    onView(n, gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: () => { n.textContent = Math.round(o.v); } }), 'top 80%');
  });
  onView('.stats', drawOn($$('.circle-scrib path'), { duration: 1.2, delay: 0.9, ease: 'power1.inOut' }), 'top 60%');
  onView('.stats', writeOn('.note--roofs').delay(1.4), 'top 60%');

  /* illustrations get "drawn in" with a wipe as they arrive */
  $$('.stats__art img, .reviews__art img, .cta__art img, .foot__art img').forEach((img) => {
    onView(img, gsap.fromTo(img, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power2.inOut' }), 'top 85%');
  });

  /* steps: cards dealt onto the table */
  onView('.step-row', gsap.from('.step', { y: 120, rotate: (i) => [-8, 5, -4][i], opacity: 0, duration: 1, stagger: 0.12, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }), 'top 85%');
  onView('.steps__head', writeOn('.note--steps').delay(0.6), 'top 70%');
  onView('.steps__head', drawOn($$('.note--steps path'), { delay: 1.4, duration: 0.6 }), 'top 70%');

  /* reviews + cta notes */
  onView('.reviews', gsap.from('.stars svg', { scale: 0, transformOrigin: '0 50%', duration: 0.7, ease: 'back.out(2)' }), 'top 75%');
  onView('.cta', writeOn('.note--cta').delay(0.8), 'top 60%');
  onView('.cta', drawOn($$('.note--cta path'), { delay: 1.6, duration: 0.6 }), 'top 60%');

  /* gentle scroll parallax on the big art */
  $$('.hero__art, .stats__art, .cta__art').forEach((f) => {
    gsap.fromTo(f, { y: 30 }, { y: -30, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.to('.big-num', { x: -20, ease: 'none', scrollTrigger: { trigger: '.stats', start: 'top bottom', end: 'bottom top', scrub: true } });

  ScrollTrigger.refresh();
});

/* ───────── resize: re-sketch everything at the new size ───────── */
let rw = innerWidth;
addEventListener('resize', () => {
  if (Math.abs(innerWidth - rw) < 2) return;
  rw = innerWidth;
  drawAll();
  ScrollTrigger.refresh();
});
