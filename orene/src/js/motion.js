import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';
import { cart, PRODUCTS, money } from './store.js';
import { addedToast } from './shell.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

export { gsap, ScrollTrigger, SplitText, Flip };

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export let lenis = null;

const readyFns = [];
let isReady = false;
export function onReady(fn) {
  if (isReady) fn(); else readyFns.push(fn);
}
function markReady() {
  isReady = true;
  document.documentElement.classList.add('is-ready');
  readyFns.splice(0).forEach((fn) => fn());
}

/* ---------------------------------------------------------------- Lenis */
function initScroll() {
  if (reduced) return;
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80, duration: 1.6 }); }
  });
}
export const lockScroll = (on) => {
  if (lenis) on ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle('is-locked', on);
};

/* ------------------------------------------------------- Curtain / route */
const NAV_FLAG = 'orene-nav';
const VISIT_FLAG = 'orene-visited';

function initCurtain() {
  const curtain = document.querySelector('[data-curtain]');
  const letters = curtain.querySelectorAll('.curtain__logo span');
  const counter = curtain.querySelector('[data-curtain-count]');
  const firstVisit = !sessionStorage.getItem(VISIT_FLAG);
  const fromNav = sessionStorage.getItem(NAV_FLAG);
  sessionStorage.setItem(VISIT_FLAG, '1');
  sessionStorage.removeItem(NAV_FLAG);

  const leave = () =>
    gsap.timeline({ onComplete: () => { curtain.classList.remove('is-cover'); gsap.set(curtain, { clearProps: 'all' }); } })
      .to(curtain.children, { yPercent: -40, autoAlpha: 0, duration: 0.6, ease: 'power3.in' })
      .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut' }, '-=0.25')
      .add(markReady, '-=0.55');

  if (reduced) { curtain.classList.remove('is-cover'); markReady(); return; }

  if (firstVisit) {
    const tl = gsap.timeline();
    const n = { v: 0 };
    tl.from(letters, { yPercent: 110, duration: 1.1, stagger: 0.07, ease: 'expo.out' })
      .to(n, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => (counter.textContent = String(Math.round(n.v)).padStart(3, '0')) }, 0)
      .add(leave, '+=0.1');
  } else {
    gsap.set(letters, { yPercent: fromNav ? 0 : 110 });
    gsap.delayedCall(0.05, leave);
  }

  // Intercept internal page links for the covering transition.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || a.hasAttribute('download')) return;
    if (url.pathname === location.pathname && url.search === location.search) { if (url.hash) return; }
    if (url.hash && url.pathname === location.pathname) return;
    e.preventDefault();
    go(url.href);
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) { curtain.classList.remove('is-cover'); gsap.set(curtain, { clearProps: 'all' }); gsap.set(curtain.children, { clearProps: 'all' }); }
  });
}

export function go(href) {
  const curtain = document.querySelector('[data-curtain]');
  const letters = curtain.querySelectorAll('.curtain__logo span');
  sessionStorage.setItem(NAV_FLAG, '1');
  if (reduced) { location.href = href; return; }
  curtain.classList.add('is-cover');
  gsap.set(curtain.children, { yPercent: 0, autoAlpha: 1 });
  gsap.set(curtain.querySelector('[data-curtain-count]'), { autoAlpha: 0 });
  gsap.timeline({ onComplete: () => (location.href = href) })
    .fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'expo.inOut' })
    .fromTo(letters, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out' }, '-=0.35');
}

/* -------------------------------------------------------- Text splitting */
const splitConfig = {
  lines: { type: 'lines', key: 'lines', stagger: 0.09, duration: 1.15 },
  words: { type: 'lines,words', key: 'words', stagger: 0.045, duration: 1 },
  chars: { type: 'lines,words,chars', key: 'chars', stagger: 0.022, duration: 1 },
};

function initSplits(root = document) {
  root.querySelectorAll('[data-split]:not(.is-split)').forEach((el) => {
    el.classList.add('is-split');
    if (reduced) return;
    const cfg = splitConfig[el.dataset.split] || splitConfig.lines;
    const now = el.hasAttribute('data-split-now');
    const delay = parseFloat(el.dataset.delay || 0);
    // The trigger lives apart from the tween: autoSplit re-splits (fonts, width
    // changes) kill the tween returned by onSplit, and a ScrollTrigger killed in
    // the middle of a refresh leaves ScrollTrigger frozen for the whole page.
    const state = { go: false, tw: null };
    const play = () => { state.go = true; state.tw?.play(); };
    if (now) onReady(play);
    else ScrollTrigger.create({ trigger: el, start: 'top 90%', onEnter: play });
    SplitText.create(el, {
      type: cfg.type,
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        const vars = { yPercent: 115, rotate: cfg.key === 'chars' ? 4 : 0, duration: cfg.duration, stagger: cfg.stagger, ease: 'expo.out', delay, paused: true };
        const tw = gsap.from(self[cfg.key], vars);
        // A re-split after the reveal has started shows the text at once.
        if (state.go) tw.progress(state.tw ? 1 : 0).play();
        state.tw = tw;
        return tw;
      },
    });
  });

  // Scroll-scrubbed word highlight (About quote).
  root.querySelectorAll('[data-scrub-words]').forEach((el) => {
    if (reduced) return;
    const split = SplitText.create(el, { type: 'words' });
    gsap.fromTo(split.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true } });
  });
}

/* ------------------------------------------------------ Viewport reveals */
export function initReveals(root = document) {
  if (reduced) return;
  root.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
    el.classList.add('is-revealed');
    const y = parseFloat(el.dataset.reveal) || 40;
    gsap.from(el, { y, autoAlpha: 0, duration: 1.2, ease: 'expo.out', delay: parseFloat(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  root.querySelectorAll('[data-stagger]:not(.is-revealed)').forEach((el) => {
    el.classList.add('is-revealed');
    gsap.from(el.children, { y: 36, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  root.querySelectorAll('[data-clip]:not(.is-revealed)').forEach((el) => {
    el.classList.add('is-revealed');
    const dir = el.dataset.clip || 'up';
    const from = { up: 'inset(100% 0% 0% 0%)', down: 'inset(0% 0% 100% 0%)', left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)' }[dir];
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%' } });
    tl.fromTo(el, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', delay: parseFloat(el.dataset.delay || 0) });
    if (img && !img.hasAttribute('data-parallax')) tl.from(img, { scale: 1.35, duration: 1.8, ease: 'expo.out' }, '<0.1');
  });
  root.querySelectorAll('[data-line]:not(.is-revealed)').forEach((el) => {
    el.classList.add('is-revealed');
    gsap.from(el, { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 95%' } });
  });
  root.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => (el.textContent = o.v.toFixed(dec)) });
  });
}

/* --------------------------------------------------------------- Parallax */
function initParallax() {
  if (reduced) return;
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || 8);
    gsap.set(el, { scale: 1 + (amt * 2.4) / 100 });
    gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.utils.toArray('[data-speed]').forEach((el) => {
    const s = parseFloat(el.dataset.speed);
    gsap.fromTo(el, { y: () => s * 120 }, { y: () => -s * 120, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  gsap.utils.toArray('[data-drift]').forEach((el) => {
    const d = parseFloat(el.dataset.drift || -12);
    gsap.fromTo(el, { xPercent: -d / 2 }, { xPercent: d / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ------------------------------------------------------- Nav + progress */
function initNav() {
  const nav = document.querySelector('[data-nav]');
  const bar = document.querySelector('[data-progress]');
  const darkSections = gsap.utils.toArray('[data-nav-theme="dark"]');
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      bar.style.transform = `scaleX(${self.progress})`;
      nav.classList.toggle('is-scrolled', y > 40);
      if (!document.documentElement.classList.contains('is-locked')) nav.classList.toggle('is-hidden', y > 220 && y > last);
      last = y;
    },
  });
  const updateTheme = () => {
    const probe = nav.offsetHeight / 2;
    const dark = darkSections.some((s) => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; });
    nav.classList.toggle('is-dark', dark);
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: updateTheme, onRefresh: updateTheme });
  updateTheme();
  nav.addEventListener('mouseenter', () => nav.classList.remove('is-hidden'));
}

/* ------------------------------------------------------ Cursor + magnet */
function initCursor() {
  const el = document.querySelector('[data-cursor-el]');
  if (!finePointer || reduced) { el.remove(); return; }
  document.documentElement.classList.add('has-cursor');
  const dot = el.querySelector('.cursor__dot');
  const ring = el.querySelector('.cursor__ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); el.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target;
    const view = t.closest('[data-cursor="view"]');
    el.classList.toggle('is-view', !!view);
    el.classList.toggle('is-hover', !view && !!t.closest('a, button, input, textarea, select, label, [data-cursor="hover"]'));
    el.classList.toggle('is-dark-bg', !!t.closest('[data-nav-theme="dark"], .menu__preview'));
  });
  document.addEventListener('pointerdown', () => el.classList.add('is-down'));
  document.addEventListener('pointerup', () => el.classList.remove('is-down'));
}

export function initMagnetic(root = document) {
  if (!finePointer || reduced) return;
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.3;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength);
    });
    el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' }); });
  });
}

/* ----------------------------------------------------------------- Menu */
function initMenu() {
  const menu = document.querySelector('[data-menu]');
  const items = menu.querySelectorAll('.menu__item');
  const labels = menu.querySelectorAll('.menu__label > span');
  const preview = menu.querySelector('.menu__preview');
  const imgs = preview.querySelectorAll('img');
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.inOut' } })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu.querySelector('.menu__bg'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 })
    .fromTo(menu.querySelector('.menu__top'), { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 0.45)
    .fromTo(labels, { yPercent: 110, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.5)
    .fromTo(menu.querySelectorAll('.menu__num, .menu__dot'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'power2.out' }, 0.8)
    .fromTo(menu.querySelector('.menu__foot'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out' }, 0.7);

  const open = () => { menu.setAttribute('aria-hidden', 'false'); menu.classList.add('is-open'); lockScroll(true); tl.timeScale(1).play(); };
  const close = () => { menu.setAttribute('aria-hidden', 'true'); menu.classList.remove('is-open'); lockScroll(false); tl.timeScale(1.6).reverse(); };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-menu-open]')) open();
    if (e.target.closest('[data-menu-close]')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) close(); });

  // Hover: move the bronze dot, preview image with clip reveal + mouse drift.
  items.forEach((item, i) => {
    item.addEventListener('pointerenter', () => {
      menu.classList.add('is-hovering');
      items.forEach((it) => it.classList.toggle('is-hover', it === item));
      imgs.forEach((im, j) => {
        if (j === i) gsap.fromTo(im, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25, zIndex: 2 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.9, ease: 'expo.out', overwrite: true });
        else gsap.set(im, { zIndex: 1 });
      });
      preview.classList.add('is-on');
    });
  });
  menu.querySelector('.menu__list').addEventListener('pointerleave', () => {
    menu.classList.remove('is-hovering');
    items.forEach((it) => it.classList.remove('is-hover'));
    preview.classList.remove('is-on');
  });
  if (finePointer) {
    const px = gsap.quickTo(preview, 'x', { duration: 0.9, ease: 'power3' });
    const py = gsap.quickTo(preview, 'y', { duration: 0.9, ease: 'power3' });
    menu.addEventListener('pointermove', (e) => { px((e.clientX / innerWidth - 0.5) * 60); py((e.clientY / innerHeight - 0.5) * 60); });
  }
}

/* --------------------------------------------------------------- Search */
function initSearch() {
  const box = document.querySelector('[data-search]');
  const input = box.querySelector('[data-search-input]');
  const results = box.querySelector('[data-search-results]');
  const render = () => {
    const q = input.value.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => !q || (p.name + ' ' + p.collection + ' ' + p.movement + ' ' + p.strap).toLowerCase().includes(q)).slice(0, 6);
    results.innerHTML = list.length
      ? list.map((p) => `<a class="search__hit" href="product.html?id=${p.id}"><img src="${p.img}" alt=""><span>${p.name}</span><em>${money(p.price)}</em></a>`).join('')
      : `<p class="muted">No timepieces match “${input.value}”.</p>`;
    gsap.from(results.children, { y: 20, autoAlpha: 0, stagger: 0.04, duration: 0.6, ease: 'expo.out' });
  };
  const open = () => {
    box.classList.add('is-open'); box.setAttribute('aria-hidden', 'false'); lockScroll(true); render();
    gsap.fromTo(box.querySelector('.search__panel'), { yPercent: -100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' });
    setTimeout(() => input.focus(), 300);
  };
  const close = () => {
    gsap.to(box.querySelector('.search__panel'), { yPercent: -100, duration: 0.6, ease: 'expo.in', onComplete: () => { box.classList.remove('is-open'); box.setAttribute('aria-hidden', 'true'); } });
    lockScroll(false);
  };
  input.addEventListener('input', render);
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-search-open]')) open();
    if (e.target.closest('[data-search-close]') || e.target === box) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.classList.contains('is-open')) close();
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
  });
}

/* ------------------------------------------------------ Add-to-cart fly */
export function flyToBag(fromEl, onDone) {
  const bag = document.querySelector('.nav__bag');
  const nav = document.querySelector('[data-nav]');
  nav.classList.remove('is-hidden');
  if (!fromEl || reduced) { onDone(); return; }
  const r = fromEl.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  const ghost = fromEl.cloneNode();
  Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', objectFit: 'contain', zIndex: 300, pointerEvents: 'none', borderRadius: '0px', background: '#fff' });
  document.body.appendChild(ghost);
  const tx = b.left + b.width / 2 - (r.left + r.width / 2);
  const ty = b.top + b.height / 2 - (r.top + r.height / 2);
  gsap.timeline({ onComplete: () => { ghost.remove(); onDone(); } })
    .to(ghost, { x: tx, duration: 0.9, ease: 'power2.inOut' }, 0)
    .to(ghost, { y: ty, duration: 0.9, ease: 'back.in(1.4)' }, 0)
    .to(ghost, { scale: 0.06, borderRadius: '50%', duration: 0.9, ease: 'power3.in' }, 0)
    .to(ghost, { autoAlpha: 0, duration: 0.15 }, 0.8);
}

function initAddToCart() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.add;
    const img = btn.closest('[data-card]')?.querySelector('img');
    btn.classList.add('is-added');
    flyToBag(img, () => { cart.add(id); addedToast(id); setTimeout(() => btn.classList.remove('is-added'), 1200); });
  });
}

/* ------------------------------------------------------------- Footer */
function initFooter() {
  const mark = document.querySelector('[data-footer-mark]');
  if (mark && !reduced) {
    gsap.from(mark.children, { yPercent: 100, duration: 1.8, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: mark, start: 'top 100%' } });
    gsap.fromTo(mark, { yPercent: 18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
  const form = document.querySelector('[data-newsletter]');
  if (form) {
    const msg = form.querySelector('.footer__msg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (!/^\S+@\S+\.\S+$/.test(input.value)) { msg.textContent = 'Please enter a valid email address.'; form.classList.add('is-error'); gsap.fromTo(input, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }); return; }
      form.classList.remove('is-error');
      form.classList.add('is-done');
      form.querySelector('.btn__label').textContent = 'Joined';
      msg.textContent = 'Welcome to ORÉNE — your first letter is on its way.';
      input.value = '';
    });
  }
}

/* --------------------------------------------------- Card tilt on hover */
export function initCardHover(root = document) {
  if (!finePointer || reduced) return;
  root.querySelectorAll('[data-card]:not(.is-tilt)').forEach((card) => {
    card.classList.add('is-tilt');
    const img = card.querySelector('.card__frame img') || card.querySelector('img');
    if (!img) return;
    const xTo = gsap.quickTo(img, 'x', { duration: 0.8, ease: 'power3' });
    const yTo = gsap.quickTo(img, 'y', { duration: 0.8, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * 18);
      yTo(((e.clientY - r.top) / r.height - 0.5) * 18);
    });
    card.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ----------------------------------------------------------------- Boot */
export async function initMotion() {
  initScroll();
  initCurtain();
  initNav();
  initCursor();
  initMenu();
  initSearch();
  initAddToCart();
  initFooter();
  initMagnetic();
  initCardHover();
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch {}
  initSplits();
  initReveals();
  initParallax();

  let t;
  const refresh = () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 150); };
  document.querySelectorAll('img').forEach((img) => { if (!img.complete) img.addEventListener('load', refresh, { once: true }); });
  window.addEventListener('load', refresh);
}

export function refreshMotion(root) {
  initSplits(root);
  initReveals(root);
  initMagnetic(root);
  initCardHover(root);
  ScrollTrigger.refresh();
}
