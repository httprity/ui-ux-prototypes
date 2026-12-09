import '@fontsource/bangers';
import '@fontsource-variable/bricolage-grotesque';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { products, money } from './data.js';

gsap.registerPlugin(ScrollTrigger);

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isMobile = () => matchMedia('(max-width: 760px)').matches;
export const STATIC = new URLSearchParams(location.search).has('static');
export const motion = !reduce && !STATIC;
export { gsap, ScrollTrigger };

/* --vw = layout width without the scrollbar, so the design unit never overflows */
const setVw = () => document.documentElement.style.setProperty('--vw', `${document.documentElement.clientWidth}px`);
setVw();
addEventListener('resize', setVw);
/* one design px in real px, measured (the unit is a CSS calc) */
const probe = document.createElement('i');
probe.style.cssText = 'position:absolute;visibility:hidden;width:calc(1000 * var(--u));height:0';
document.documentElement.appendChild(probe);
export const U = () => probe.getBoundingClientRect().width / 1000;

/* run a tween when an element scrolls into view (never once:true: it froze iOS before) */
export function onView(el, fn, start = 'top 82%') {
  if (!motion) return;
  let done = false;
  ScrollTrigger.create({ trigger: el, start, onEnter: () => { if (!done) { done = true; fn(); } } });
}

/* ───────── icons ───────── */
const ic = {
  bag: '<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>',
  insta: '<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.3 5.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 12 2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.5-4.4-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.4-.6-2.2-2.6-2.2-4.2 0-3.4 2.5-6.6 7.2-6.6 3.8 0 6.7 2.7 6.7 6.3 0 3.8-2.4 6.8-5.7 6.8-1.1 0-2.2-.6-2.5-1.3l-.7 2.6c-.2 1-.9 2.2-1.4 2.9A10 10 0 1 0 12 2z"/></svg>',
  yt: '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg>',
  pop: '<path d="M12 2c5 0 9 3.6 9 8.4V26a3 3 0 0 1-3 3h-4.2v9.3a2.8 2.8 0 0 1-5.6 0V29H6a3 3 0 0 1-3-3V10.4C3 5.6 7 2 12 2z" transform="translate(5 0)"/><path d="M14 7c2.6.4 4.6 2.2 5 4.6" fill="none" stroke="#ffe3b6" stroke-width="2.4" stroke-linecap="round" transform="translate(5 0)"/>',
};
export { ic };

/* ───────── cart (kept between pages) ───────── */
const KEY = 'scoops-cart';
export const cart = {
  items: JSON.parse(localStorage.getItem(KEY) || '[]'),
  get count() { return this.items.reduce((n, i) => n + i.qty, 0); },
  add(item) {
    const hit = this.items.find((i) => i.id === item.id && i.size === item.size);
    if (hit) hit.qty += item.qty; else this.items.push(item);
    localStorage.setItem(KEY, JSON.stringify(this.items));
    renderCount(true);
  },
};
function renderCount(bump) {
  const el = $('.nav__cart');
  if (!el) return;
  $('b', el).textContent = cart.count;
  if (bump) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
}

/* ───────── nav + footer ───────── */
const page = document.body.className.replace('page-', '');
const navLinks = [['Home', 'index.html', 451], ['About', 'index.html#about', 554], ['Shop', 'shop.html', 878]];
$('#nav').outerHTML = `
<header class="nav" data-nav>
  <span class="nav__pill"></span>
  ${navLinks.map(([t, h, x]) => `<a class="nav__link" href="${h}" style="left:calc(${x - 387} * var(--u))"${(t === 'Home' && page === 'home') || (t === 'Shop' && page !== 'home') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
  <a class="nav__logo" href="index.html" aria-label="Scoops home">${'SCOOPS'.split('').map((c) => `<span>${c}</span>`).join('')}</a>
  <a class="nav__link nav__cart" href="shop.html" style="left:calc(${981 - 387} * var(--u))">Cart (<b>0</b>)</a>
  <button class="nav__burger" type="button" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
  <nav class="nav__menu" aria-label="Mobile">${navLinks.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}<a href="#" data-builder>Build a scoop</a></nav>
</header>`;
renderCount(false);
const nav = $('[data-nav]');
$('.nav__burger').addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  $('.nav__burger').setAttribute('aria-expanded', open);
});
$$('.nav__menu a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('is-open')));

$('#footer').outerHTML = `
<footer class="foot">
  <div class="foot__pages"><h2 class="foot__h">Pages</h2><ul><li><a href="index.html">Home</a></li><li><a href="index.html#about">About</a></li><li><a href="shop.html">Shop</a></li><li><a href="index.html#contact">Contact</a></li></ul></div>
  <div class="foot__follow"><h2 class="foot__h">Follow us</h2>
    <div class="foot__social"><a href="#" aria-label="Instagram">${ic.insta}</a><a href="#" aria-label="Facebook">${ic.fb}</a><a href="#" aria-label="Pinterest">${ic.pin}</a><a href="#" aria-label="YouTube">${ic.yt}</a></div></div>
  <div class="foot__addr"><h2 class="foot__h">Address</h2><p>245 Sweet Street, Dessert City</p></div>
  <p class="foot__big display">We make crave flavours that bring people together!</p>
  <div class="foot__contact"><a href="tel:+15551234567">+1 (555) 123-4567</a><a href="mailto:hello@scoops.com">hello@scoops.com</a></div>
  <div class="foot__word" aria-hidden="true">${'SCOOPS'.split('').map((c) => `<span>${c}</span>`).join('')}</div>
</footer>`;

/* hide the nav while scrolling down, bring it back on the way up */
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('is-hidden', y > 300 && y > lastY + 4 && !nav.classList.contains('is-open'));
  if (y < lastY - 4 || y < 300) nav.classList.remove('is-hidden');
  lastY = y;
}, { passive: true });

/* ───────── smooth scroll ───────── */
export let lenis = null;
if (motion) {
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"], a[href^="index.html#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').split('#')[1];
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: -20, duration: 1.4 });
  }));
}

/* ───────── toast ───────── */
const toastEl = document.createElement('div');
toastEl.className = 'toast';
toastEl.setAttribute('role', 'status');
document.body.appendChild(toastEl);
let toastT = 0;
export function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
}

/* ───────── fly a product picture into the cart ───────── */
export function flyToCart(fromImg, item, rect) {
  const done = () => { cart.add(item); toast(`${item.qty > 1 ? item.qty + ' × ' : ''}${item.name} added!`); };
  const target = $('.nav__cart');
  nav.classList.remove('is-hidden');
  if (!motion || !fromImg || !target) return done();
  const a = rect || fromImg.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const f = fromImg.cloneNode(true);
  f.setAttribute('class', 'flyer');
  Object.assign(f.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.appendChild(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap.timeline({ onComplete: () => { f.remove(); done(); } })
    .to(f, { duration: 0.9, x: dx, ease: 'power1.inOut' }, 0)
    .to(f, { duration: 0.9, y: dy, ease: 'back.in(1.6)' }, 0)
    .to(f, { duration: 0.9, scale: 0.08, rotation: gsap.utils.random(-300, 300), ease: 'power2.in' }, 0);
}

/* ───────── product card ───────── */
const imgBox = { 'p-tub-choc': [89, 282], 'p-bar': [52, 355], 'p-sundae': [53, 339], 'p-cone-choc': [77, 354], 'p-cone-pink': [69, 349], 'p-tub-blue': [108, 283], 'p-tub-straw': [104, 290] };
export function cardHTML(p, i = 0) {
  const [py, ph] = imgBox[p.img] || [80, 300];
  return `<article class="card" style="--tint:${p.tint};--rot:${i % 2 ? 1.2 : -1.2}deg" data-id="${p.id}">
    <a class="card__link" href="product.html?id=${p.id}" aria-label="${p.name}"></a>
    <div class="card__img" style="--py:calc(${py} * var(--u));--ph:calc(${ph} * var(--u))"><img src="/img/${p.img}.webp" alt="" loading="lazy" /></div>
    <h3 class="card__name display">${p.name}</h3>
    <p class="card__price">${money(p.price)}</p>
    <button class="bag" type="button" aria-label="Add ${p.name} to cart">${ic.bag}</button>
  </article>`;
}

/* cards: product wobbles toward the pointer, the bag sends it flying to the cart */
export function wireCards(root) {
  $$('.card', root).forEach((card) => {
    if (card.dataset.wired) return;
    card.dataset.wired = 1;
    const img = $('.card__img img', card);
    const p = products.find((x) => x.id === card.dataset.id);
    $('.bag', card).addEventListener('click', (e) => {
      e.preventDefault();
      const bag = e.currentTarget;
      bag.classList.add('is-added');
      setTimeout(() => bag.classList.remove('is-added'), 1200);
      if (motion) {
        gsap.timeline()
          .to(card, { scaleX: 1.06, scaleY: 0.9, duration: 0.1, ease: 'power1.out' })
          .to(card, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1.4, 0.3)' });
        gsap.fromTo(img, { scale: 1 }, { scale: 1.18, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
      }
      flyToCart(img, { id: p.id, name: p.name, price: p.price, size: 'Regular', qty: 1 });
    });
    if (!motion || !fine) return;
    card.classList.add('is-js');
    const tiltX = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
    const tiltY = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
    const lift = gsap.quickTo(card, 'y', { duration: 0.5, ease: 'power3' });
    const rot = gsap.quickTo(img, 'rotation', { duration: 0.6, ease: 'power3' });
    const tx = gsap.quickTo(img, 'x', { duration: 0.6, ease: 'power3' });
    const ty = gsap.quickTo(img, 'y', { duration: 0.6, ease: 'power3' });
    card.addEventListener('pointerenter', () => {
      /* set here, not once: the drop-in entrance clears transforms when it ends */
      gsap.set(card, { transformPerspective: 900 });
      if (gsap.isTweening(img)) return;
      /* the treat hops up, spins a little, lands with a squash and throws sprinkles */
      gsap.timeline()
        .to(img, { yPercent: -16, rotation: gsap.utils.random([-12, 12]), scaleY: 1.1, scaleX: 0.93, duration: 0.22, ease: 'power2.out' })
        .to(img, { yPercent: 0, rotation: 0, scaleY: 1, scaleX: 1, duration: 0.22, ease: 'power2.in' })
        .to(img, { scaleY: 0.85, scaleX: 1.12, duration: 0.07 })
        .to(img, { scaleY: 1, scaleX: 1, duration: 0.8, ease: 'elastic.out(1.3, 0.3)' });
      const r = img.getBoundingClientRect();
      setTimeout(() => sprinkles(r.left + r.width / 2, r.top + r.height * 0.25, 10, 0.55), 180);
    });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      tiltY(nx * 16); tiltX(-ny * 12); lift(-12 * U());
      rot(nx * 14); tx(nx * 24); ty(ny * 16 - 10);
    });
    card.addEventListener('pointerleave', () => {
      gsap.to(card, { rotationX: 0, rotationY: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      rot(0); tx(0); ty(0);
    });
  });
}

/* ───────── split text into letters for bouncy entrances ───────── */
export function split(el) {
  if (el.dataset.done) return $$('.ch', el);
  el.dataset.done = 1;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          const wd = document.createElement('span');
          wd.className = 'wd';
          [...w].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; wd.appendChild(s); });
          frag.appendChild(wd);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName !== 'svg') walk(n);
    });
  };
  /* innerText turns <br> into a line break, so words either side keep their space */
  el.setAttribute('aria-label', (el.innerText || el.textContent).replace(/\s+/g, ' ').trim());
  walk(el);
  $$('.wd', el).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  return $$('.ch', el);
}
/* headings: each word plops down like a scoop landing on a cone — falls, squashes flat, springs back */
export function popIn(el, delay = 0) {
  split(el);
  if (!motion) return;
  const words = $$('.wd', el);
  gsap.set(words, { y: '-1.6em', opacity: 0, transformOrigin: '50% 100%' });
  onView(el, () => words.forEach((w, i) => {
    gsap.timeline({ delay: delay + i * 0.11 })
      .to(w, { y: 0, opacity: 1, scaleY: 1.18, scaleX: 0.9, duration: 0.34, ease: 'power2.in' })
      .to(w, { scaleY: 0.62, scaleX: 1.28, duration: 0.09, ease: 'power1.out' })
      .to(w, { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1.3, 0.3)', clearProps: 'transform,opacity' });
  }));
}

/* product cards: they fall in like scoops dropped on the counter, then the treat hops out */
export function dropCards(cards, delay = 0) {
  if (!motion || !cards.length) return;
  const imgs = cards.map((c) => $('.card__img img', c));
  gsap.set(cards, { y: -160, rotation: () => gsap.utils.random(-14, 14), opacity: 0, transformOrigin: '50% 100%' });
  gsap.set(imgs, { scale: 0, rotation: -30 });
  cards.forEach((c, i) => {
    const d = delay + i * 0.09;
    gsap.timeline({ delay: d })
      .to(c, { y: 0, opacity: 1, rotation: 0, scaleY: 1.08, scaleX: 0.95, duration: 0.42, ease: 'power2.in' })
      .to(c, { scaleY: 0.86, scaleX: 1.07, duration: 0.1, ease: 'power1.out' })
      .to(c, { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1.2, 0.35)', clearProps: 'transform,opacity' });
    gsap.to(imgs[i], { scale: 1, rotation: 0, duration: 1, delay: d + 0.45, ease: 'elastic.out(1.1, 0.4)', clearProps: 'transform' });
  });
}
/* letters jump when hovered */
export function jelly(el) {
  if (!motion || !fine) return;
  split(el).forEach((c) => c.addEventListener('pointerenter', () => {
    if (gsap.isTweening(c)) return;
    gsap.fromTo(c, { y: 0, rotation: 0 }, { keyframes: [{ y: '-0.18em', rotation: gsap.utils.random(-14, 14), duration: 0.18, ease: 'power2.out' }, { y: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.35)' }] });
  }));
}

/* ───────── drag anything with a little throw and tilt ───────── */
export function draggable(el, { spring = true } = {}) {
  if (!motion) return;
  let sx = 0, sy = 0, ox = 0, oy = 0, lastX = 0, vx = 0, vy = 0, lastY = 0, on = false;
  /* GSAP writes rotate:none inline, so hand the CSS tilt over to GSAP first */
  const base = parseFloat(getComputedStyle(el).rotate) || 0;
  gsap.set(el, { rotation: base });
  el.addEventListener('pointerdown', (e) => {
    on = true; el.setPointerCapture(e.pointerId);
    sx = e.clientX; sy = e.clientY;
    ox = gsap.getProperty(el, 'x'); oy = gsap.getProperty(el, 'y');
    lastX = e.clientX; lastY = e.clientY;
    gsap.to(el, { scale: 1.05, duration: 0.3, ease: 'back.out(3)' });
    el.style.zIndex = 5;
  });
  el.addEventListener('pointermove', (e) => {
    if (!on) return;
    vx = e.clientX - lastX; vy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    gsap.set(el, { x: ox + e.clientX - sx, y: oy + e.clientY - sy, rotation: base + gsap.utils.clamp(-18, 18, vx * 1.2) });
  });
  const up = () => {
    if (!on) return;
    on = false;
    const toX = spring ? 0 : gsap.getProperty(el, 'x') + vx * 8;
    const toY = spring ? 0 : gsap.getProperty(el, 'y') + vy * 8;
    gsap.to(el, { x: toX, y: toY, rotation: base, scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.45)' });
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

/* ───────── magnetic pull ───────── */
export function magnet(el, strength = 0.35) {
  if (!motion || !fine) return;
  const tx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
  const ty = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    tx((e.clientX - r.left - r.width / 2) * strength);
    ty((e.clientY - r.top - r.height / 2) * strength);
  });
  el.addEventListener('pointerleave', () => { tx(0); ty(0); });
}

/* ───────── sprinkles burst wherever you click ───────── */
const SPRINKLE = ['#ff5d8f', '#ffd60a', '#4cc9f0', '#80ed99', '#ffffff', '#ff9f1c', '#b388eb'];
export function sprinkles(x, y, n = 18, power = 1) {
  if (!motion) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'sprinkle';
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    s.style.background = SPRINKLE[i % SPRINKLE.length];
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, v = gsap.utils.random(70, 190) * power;
    gsap.timeline({ onComplete: () => s.remove() })
      .set(s, { rotation: gsap.utils.random(0, 360), xPercent: -50, yPercent: -50 })
      .to(s, { x: Math.cos(a) * v, y: Math.sin(a) * v - 40 * power, rotation: '+=' + gsap.utils.random(-360, 360), duration: 0.55, ease: 'power2.out' })
      .to(s, { y: '+=' + gsap.utils.random(120, 220), opacity: 0, duration: 0.7, ease: 'power1.in' });
  }
}
if (motion) {
  addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('input, select, label, [data-drag], .tags li, .drops__track, .reviews__viewport, .builder__box')) return;
    sprinkles(e.clientX, e.clientY, e.target.closest('a, button') ? 26 : 14, e.target.closest('a, button') ? 1.25 : 1);
  });
}

/* footer word: letters hop as you pass; marquee helper below */
$$('.foot__word span').forEach((s) => s.addEventListener('pointerenter', () => {
  if (!motion) return;
  gsap.fromTo(s, { rotation: 0 }, { rotation: gsap.utils.random(-10, 10), duration: 0.8, ease: 'elastic.out(1.2, 0.3)', yoyo: true, repeat: 1 });
}));
jelly($('.foot__big'));

/* "Build a scoop" buttons open the builder (loaded on demand) */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-builder]');
  if (!b) return;
  e.preventDefault();
  const { openBuilder } = await import('./builder.js');
  openBuilder({ $, $$, gsap, motion, flyToCart, sprinkles, lenis });
});

/* entrance for nav */
/* animate top, not transform: the nav is centred with the CSS translate property, which GSAP would fold into its own transform */
if (motion) gsap.from('.nav', { top: -90, duration: 1, ease: 'elastic.out(1, 0.6)', delay: 0.2, clearProps: 'top' });
