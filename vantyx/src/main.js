import '@fontsource-variable/dm-sans';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('static');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const mobile = () => innerWidth <= 760;
const U = () => (mobile() ? innerWidth / 390 : Math.min(innerWidth, 1680) / 1440);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* play a paused tween once when its trigger scrolls in (never once:true — it froze mobile on ORÉNE) */
function onView(trigger, tween, start = 'top 85%') {
  tween.pause();
  let played = false;
  ScrollTrigger.create({
    trigger,
    start,
    onEnter: () => { if (!played) { played = true; tween.play(); } },
  });
  return tween;
}

/* ───────── smooth scroll ───────── */
const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduce });
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 && id !== '#top') return;
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    closeMenu();
    lenis.scrollTo(target, { offset: 0, duration: 1.4 });
  });
});

/* ───────── logo mark: 11 spindle bars ───────── */
const BARS = [62, 92, 140, 178, 204, 216, 204, 178, 140, 92, 62];
function buildMark(svg) {
  const w = 15.5, step = 18.3, cy = 109;
  svg.innerHTML = BARS.map((h, i) => {
    const cx = 9.5 + i * step, t = cy - h / 2, b = cy + h / 2, k = w * 1.6;
    return `<path d="M${cx} ${t} C${cx + w / 2} ${t + k * 0.6} ${cx + w / 2} ${t + k} ${cx + w / 2} ${t + k * 1.2} L${cx + w / 2} ${b - k * 1.2} C${cx + w / 2} ${b - k} ${cx + w / 2} ${b - k * 0.6} ${cx} ${b} C${cx - w / 2} ${b - k * 0.6} ${cx - w / 2} ${b - k} ${cx - w / 2} ${b - k * 1.2} L${cx - w / 2} ${t + k * 1.2} C${cx - w / 2} ${t + k} ${cx - w / 2} ${t + k * 0.6} ${cx} ${t}Z"/>`;
  }).join('');
  gsap.set(svg.children, { transformOrigin: '50% 50%' });
  return [...svg.children];
}
$$('svg.mark').forEach(buildMark);

/* ───────── letter roll on hover ───────── */
$$('[data-roll]').forEach((el) => {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.innerHTML = [...text].map((c, i) => `<span class="roll__ch" aria-hidden="true" style="--d:${i}" data-ch="${c}">${c}</span>`).join('');
});

/* ───────── cursor ───────── */
const cursor = $('.cursor');
if (fine && cursor) {
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
  $$('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => cursor.classList.add('is-view'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-view'));
  });
  $$('a:not([data-cursor]), button').forEach((el) => {
    el.addEventListener('pointerenter', () => cursor.classList.add('is-link'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-link'));
  });
} else if (cursor) cursor.remove();

/* ───────── magnetic + flood origin ───────── */
if (fine) {
  $$('[data-magnetic]').forEach((el) => {
    const s = parseFloat(el.dataset.magnetic) || 0.3;
    const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * s);
      my((e.clientY - r.top - r.height / 2) * s);
    });
    el.addEventListener('pointerenter', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    el.addEventListener('pointerleave', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      mx(0); my(0);
    });
  });
}

/* ───────── nav: hide on scroll down, menu overlay ───────── */
const nav = $('.nav');
const menu = $('#menu');
const menuBtn = $('.nav__menu');
let menuOpen = false;
let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  if (menuOpen) return;
  if (scroll > 300 && scroll > lastY + 2) nav.classList.add('is-hidden');
  else if (scroll < lastY - 2 || scroll < 300) nav.classList.remove('is-hidden');
  lastY = scroll;
});
const menuTl = gsap.timeline({ paused: true })
  .set(menu, { visibility: 'visible' })
  .to(menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
  .from($$('li', menu), { yPercent: 120, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'power4.out' }, '-=0.35')
  .from('.menu__foot', { opacity: 0, y: 20, duration: 0.5 }, '-=0.4');
function closeMenu() {
  if (!menuOpen) return;
  menuOpen = false;
  nav.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-hidden', 'true');
  menuTl.timeScale(1.6).reverse();
  lenis.start();
}
menuBtn.addEventListener('click', () => {
  if (menuOpen) return closeMenu();
  menuOpen = true;
  nav.classList.add('is-open');
  nav.classList.remove('is-hidden');
  menuBtn.setAttribute('aria-expanded', 'true');
  menu.setAttribute('aria-hidden', 'false');
  menuTl.timeScale(1).play();
  lenis.stop();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

/* ───────── hero image strip: endless, scroll-velocity driven ───────── */
const track = $('.strip__track');
const originals = [...track.children];
originals.forEach((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); track.appendChild(k); });
let stripX = 0, loopW = 0, boost = 0, hoverSlow = 1;
const measureStrip = () => {
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  loopW = originals.reduce((w, c) => w + c.getBoundingClientRect().width + gap, 0);
  stripX = 238 * U() - loopW; // cup card starts where the design puts it
};
measureStrip();
const setStrip = gsap.quickSetter(track, 'x', 'px');
const skewStrip = gsap.quickTo(track, 'skewX', { duration: 0.6, ease: 'power3' });
track.addEventListener('pointerenter', () => gsap.to({ v: hoverSlow }, { v: 0.15, duration: 0.6, onUpdate() { hoverSlow = this.targets()[0].v; } }));
track.addEventListener('pointerleave', () => gsap.to({ v: hoverSlow }, { v: 1, duration: 0.8, onUpdate() { hoverSlow = this.targets()[0].v; } }));
lenis.on('scroll', ({ velocity }) => { boost = velocity; });
if (!reduce) {
  gsap.ticker.add((t, dt) => {
    const speed = (0.045 * U() + Math.abs(boost) * 0.02) * hoverSlow;
    stripX += speed * dt; // always drifts left → right; scrolling only speeds it up
    if (stripX <= -loopW) stripX += loopW;
    if (stripX > 0) stripX -= loopW;
    setStrip(stripX);
    skewStrip(gsap.utils.clamp(-6, 6, Math.abs(boost) * 0.25));
    boost *= 0.92;
  });
} else setStrip(stripX);

/* ───────── moving gradient: drifting blobs + cursor glow ───────── */
if (!reduce) {
  const drift = (el, rx, ry, d) => gsap.to(el, {
    x: () => gsap.utils.random(-rx, rx) * U(), y: () => gsap.utils.random(-ry, ry) * U(),
    scale: () => gsap.utils.random(0.85, 1.25), duration: d, ease: 'sine.inOut',
    repeat: -1, repeatRefresh: true, yoyo: true,
  });
  drift('.aura__blob--a', 260, 160, 6);
  drift('.aura__blob--b', 280, 180, 7.5);
  const hero = $('.hero');
  const blobC = $('.aura__blob--c');
  const gx = gsap.quickTo(blobC, 'x', { duration: 1.6, ease: 'power3' });
  const gy = gsap.quickTo(blobC, 'y', { duration: 1.6, ease: 'power3' });
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    gx(e.clientX - r.left - r.width * 0.3 - blobC.offsetWidth / 2);
    gy(e.clientY - r.top - r.height * 0.4 - blobC.offsetHeight / 2);
  });
  gsap.to('.cta__glow', { scale: 1.25, xPercent: 8, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.works__glow', { x: -160 * U(), y: 120 * U(), scale: 1.3, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
}

/* ───────── text splitting (after fonts so lines measure right) ───────── */
document.fonts.ready.then(() => {
  const titleSplit = SplitText.create('[data-hero-title]', { type: 'words,chars', charsClass: 'ch', wordsClass: 'wd' });
  const ctaSplit = SplitText.create('[data-cta-title]', { type: 'lines,words,chars', charsClass: 'ch', linesClass: 'cta-line', mask: 'lines' });
  const lineSplits = $$('[data-lines]').map((el) => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' }));
  const fillSplit = SplitText.create('.about__title .dim', { type: 'words', wordsClass: 'w' });
  const aboutLines = SplitText.create('.about__title', { type: 'lines', mask: 'lines', linesClass: 'ln' });

  if (reduce) {
    gsap.set(fillSplit.words, { color: '#fff' });
    $('.loader')?.remove();
    ScrollTrigger.refresh();
    return;
  }

  /* section heading reveals */
  lineSplits.forEach((s) => onView(s.elements[0], gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.09 })));
  onView('.about__title', gsap.from(aboutLines.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.07 }), 'top 80%');

  /* about: grey words fill to white as you read */
  gsap.to(fillSplit.words, {
    color: '#ffffff', stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.about__title', start: 'top 55%', end: 'bottom 35%', scrub: true },
  });

  /* CTA headline: letters ripple up */
  onView('.cta', gsap.from(ctaSplit.chars, { yPercent: 120, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: { each: 0.018, from: 'center' } }), 'top 60%');

  gsap.to('.strip', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__foot', { y: -80 * U(), ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

  intro(titleSplit);
  ScrollTrigger.refresh();
});

/* ───────── loader + intro ───────── */
function intro(titleSplit) {
  const loader = $('.loader');
  const bars = $$('.loader .mark path');
  const count = $('.loader__count span');
  const n = { v: 0 };
  const tl = gsap.timeline();
  gsap.set(titleSplit.chars, { yPercent: 105 });
  gsap.set('.hero__title', { clipPath: 'inset(-10% -2% 0 -2%)' });
  tl.from(bars, { scaleY: 0, duration: 0.7, stagger: { each: 0.05, from: 'center' }, ease: 'expo.out' })
    .to(n, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(n.v); } }, 0)
    .to(bars, { scaleY: 0.25, duration: 0.35, stagger: { each: 0.03, from: 'edges' }, ease: 'power2.in' }, 1.15)
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, 1.4)
    .add(() => loader.remove())
    .from('.nav', { y: -120 * U(), duration: 1, ease: 'expo.out', clearProps: 'all' }, 1.75)
    .from('.strip__card', { y: 140 * U(), rotate: 4, opacity: 0, duration: 1.1, stagger: 0.06, ease: 'expo.out', clearProps: 'all' }, 1.65)
    .to(titleSplit.chars, { yPercent: 0, duration: 1.2, stagger: 0.035, ease: 'expo.out', onComplete: () => gsap.set('.hero__title', { clearProps: 'clipPath' }) }, 1.8)
    .from('.hero__tags li', { y: 20, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out' }, 2.0)
    .from('.hero__sub > *', { yPercent: 100, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out' }, 2.15)
    .from('.hero__para, .hero__btn', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 2.3);
}

/* ───────── reveal + parallax images ───────── */
if (!reduce) {
  $$('[data-clip]').forEach((el) => {
    onView(el, gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }), 'top 88%');
  });
  $$('[data-parallax-img]').forEach((img) => {
    gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-fade]').forEach((el) => onView(el, gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out' })));
  onView('.about__note', gsap.from('.about__note', { y: 30, opacity: 0, duration: 1, ease: 'power3.out' }));
  onView('.about__btn', gsap.from('.about__btn', { scale: 0.6, opacity: 0, duration: 1, ease: 'elastic.out(1, 0.6)' }), 'top 92%');
}

/* ───────── services: cards stack as you scroll ───────── */
const cards = $$('.svc');
cards.forEach((card) => card.insertAdjacentHTML('beforeend', '<i class="svc__shade" aria-hidden="true"></i>'));
if (!reduce) {
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    const img = $('.svc__media img', card);
    gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 30%', scrub: true } });
    onView(card, gsap.from($$('.svc__num, .svc__title, .svc__desc, .tags li', card), { y: 40, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', clearProps: 'all' }), 'top 75%');
    if (!next) return;
    const st = { trigger: next, start: 'top bottom', end: () => `top ${parseFloat(getComputedStyle(next).top) + 2}px`, scrub: true };
    gsap.to(card, { scale: () => 1 - (cards.length - i) * 0.025, ease: 'none', scrollTrigger: st });
    gsap.to($('.svc__shade', card), { opacity: 0.6, ease: 'none', scrollTrigger: { ...st } });
  });
}

/* ───────── works ───────── */
if (!reduce) {
  $$('.work').forEach((w, i) => {
    onView(w, gsap.from($('.work__meta', w), { y: 30, opacity: 0, duration: 0.9, delay: 0.5, ease: 'power3.out' }), 'top 85%');
    gsap.fromTo(w, { y: 120 * U() * (i % 2 ? 1.4 : 1) }, { y: -60 * U(), ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  onView('.works__outro', gsap.from('.works__outro > *', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }));
}

/* ───────── reviews ───────── */
if (!reduce) {
  $$('.review').forEach((r) => onView(r, gsap.from(r, { x: 120 * U(), rotate: 3, opacity: 0, duration: 1.1, ease: 'expo.out' }), 'top 90%'));
  const b = $('[data-count]');
  const target = parseFloat(b.dataset.count);
  const o = { v: 0 };
  onView('.rating', gsap.timeline()
    .from('.rating', { scale: 0.4, opacity: 0, duration: 1, ease: 'elastic.out(1, 0.55)' })
    .from('.rating__star', { rotate: -220, duration: 1.2, ease: 'expo.out' }, 0)
    .to(o, { v: target, duration: 1.2, ease: 'power2.out', onUpdate: () => { b.textContent = o.v.toFixed(1); } }, 0), 'top 90%');
  $('.rating').addEventListener('pointerenter', () => gsap.fromTo('.rating__star', { rotate: 0 }, { rotate: 144, duration: 0.9, ease: 'back.out(2)' }));
}

/* ───────── CTA: floating portraits react to cursor + scroll ───────── */
const floats = $$('.float');
if (!reduce) {
  floats.forEach((f, i) => {
    const d = parseFloat(f.dataset.depth);
    onView('.cta', gsap.from(f, { scale: 0.3, rotate: (i % 2 ? 12 : -12), opacity: 0, duration: 1.4, delay: 0.1 * i, ease: 'expo.out' }), 'top 65%');
    gsap.fromTo(f, { yPercent: 40 * d }, { yPercent: -40 * d, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to($('img', f), { scale: 1.08, duration: 4 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  if (fine) {
    const cta = $('.cta');
    const qx = floats.map((f) => gsap.quickTo(f, 'x', { duration: 1.2, ease: 'power3' }));
    const qr = floats.map((f) => gsap.quickTo(f, 'rotation', { duration: 1.2, ease: 'power3' }));
    const inner = floats.map((f) => gsap.quickTo($('img', f), 'xPercent', { duration: 1.2, ease: 'power3' }));
    cta.addEventListener('pointermove', (e) => {
      const r = cta.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      floats.forEach((f, i) => {
        const d = parseFloat(f.dataset.depth);
        qx[i](-nx * 90 * d * U());
        qr[i](nx * 6 * d);
        inner[i](nx * 4);
      });
    });
    cta.addEventListener('pointerleave', () => { qx.forEach((q) => q(0)); qr.forEach((q) => q(0)); inner.forEach((q) => q(0)); });
  }
}

/* ───────── footer mark: live equalizer ───────── */
const liveBars = $$('.mark--live path');
if (!reduce && liveBars.length) {
  const eq = gsap.to(liveBars, {
    scaleY: () => gsap.utils.random(0.35, 1), duration: 0.45, ease: 'sine.inOut',
    stagger: { each: 0.05, repeat: -1, yoyo: true, repeatRefresh: true }, paused: true,
  });
  ScrollTrigger.create({ trigger: '.foot', start: 'top bottom', onToggle: (s) => (s.isActive ? eq.play() : eq.pause()) });
  $('.foot__logo').addEventListener('pointerenter', () => gsap.to(eq, { timeScale: 3, duration: 0.3 }));
  $('.foot__logo').addEventListener('pointerleave', () => gsap.to(eq, { timeScale: 1, duration: 0.6 }));
}

/* ───────── resize ───────── */
let rw = innerWidth;
addEventListener('resize', () => {
  if (Math.abs(innerWidth - rw) < 2) return;
  rw = innerWidth;
  measureStrip();
  ScrollTrigger.refresh();
});
