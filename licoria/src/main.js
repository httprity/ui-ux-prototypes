import '@fontsource/bangers';
import '@fontsource-variable/bricolage-grotesque';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('static');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const rand = gsap.utils.random;

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: 0.1, anchors: true, smoothWheel: !reduce });
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* Plays a tween the first time its trigger scrolls into view.
   (No `once: true` — killing triggers during a refresh freezes ScrollTrigger.) */
function onView(trigger, tween, start = 'top 85%') {
  tween.pause();
  let done = false;
  ScrollTrigger.create({ trigger, start, onEnter: () => { if (!done) { done = true; tween.play(); } } });
  return tween;
}

/* ---------- button labels: per-letter roll ---------- */
document.querySelectorAll('[data-roll]').forEach((el) => {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  [...text].forEach((ch, i) => {
    const s = document.createElement('span');
    s.className = 'roll';
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--d', `${i * 0.022}s`);
    const c = ch === ' ' ? ' ' : ch;
    s.innerHTML = `<i>${c}</i><i>${c}</i>`;
    el.appendChild(s);
  });
});

/* fill bubble grows from where the pointer enters */
document.querySelectorAll('.btn').forEach((b) => {
  b.addEventListener('pointerenter', (e) => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', `${e.clientX - r.left}px`);
    b.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

/* ---------- jelly headings: letters bounce when touched ---------- */
const jellies = [...document.querySelectorAll('[data-jelly]')].map((el) => {
  const split = SplitText.create(el, { type: 'words,chars', charsClass: 'char', wordsClass: 'word' });
  split.chars.forEach((c) => {
    c.addEventListener('pointerenter', () => {
      if (gsap.isTweening(c)) return;
      gsap.timeline()
        .to(c, { yPercent: -28, scaleY: 1.12, scaleX: 0.92, rotation: rand(-14, 14), duration: 0.22, ease: 'power2.out' })
        .to(c, { yPercent: 0, scaleY: 1, scaleX: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' });
      c.style.color = gsap.utils.random(['#FDA53B', '#FF6B5B', '#30B8AC', '']);
      setTimeout(() => (c.style.color = ''), 900);
    });
  });
  return { el, split };
});

/* ---------- wavy links ---------- */
document.querySelectorAll('[data-wave]').forEach((el) => {
  const split = SplitText.create(el, { type: 'chars', charsClass: 'char' });
  el.addEventListener('pointerenter', () => {
    gsap.fromTo(split.chars, { y: 0 }, { keyframes: { y: ['0em', '-0.22em', '0.06em', '0em'], rotation: [0, -8, 4, 0] }, duration: 0.55, stagger: 0.035, ease: 'none', overwrite: true });
  });
});

/* ---------- footer word: piano keys ---------- */
const keys = SplitText.create('[data-keys]', { type: 'chars', charsClass: 'char' });
keys.chars.forEach((c, i) => {
  c.addEventListener('pointerenter', () => {
    gsap.timeline()
      .to(c, { yPercent: -12, rotation: i % 2 ? 4 : -4, color: '#FDA53B', duration: 0.18, ease: 'power2.out' })
      .to(c, { yPercent: 0, rotation: 0, color: '#6B7034', duration: 1, ease: 'elastic.out(1, 0.3)' });
  });
});

/* ---------- dish cards: 3D tilt toward the pointer ---------- */
if (fine) {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const lift = gsap.quickTo(card, 'y', { duration: 0.6, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ry(nx * 16); rx(-ny * 12); lift(-10);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); lift(0); });
  });
}

/* ---------- cursor ---------- */
if (fine && !reduce) {
  document.documentElement.classList.add('has-cursor');
  const cur = document.querySelector('.cursor');
  const text = cur.querySelector('[data-cursor-text]');
  const emoji = cur.querySelector('[data-cursor-emoji]');
  const mx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3.out' });
  const my = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); });
  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      text.textContent = el.dataset.cursor.repeat(2);
      emoji.textContent = el.dataset.emoji || '🌮';
      cur.classList.add('is-badge');
    });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-badge'));
  });
  document.querySelectorAll('a, button').forEach((el) => {
    if (el.closest('[data-cursor]')) return;
    el.addEventListener('pointerenter', () => cur.classList.add('is-link'));
    el.addEventListener('pointerleave', () => cur.classList.remove('is-link'));
  });
  document.addEventListener('pointerleave', () => gsap.to(cur, { autoAlpha: 0, duration: 0.2 }));
  document.addEventListener('pointerenter', () => gsap.to(cur, { autoAlpha: 1, duration: 0.2 }));
}

/* ---------- shout marquee: speed follows the scroll ---------- */
const track = document.querySelector('.shout__track');
const set = track.querySelector('.shout__set');
let shoutX = 0, dir = -1, boost = 0, slow = 1;
track.addEventListener('pointerenter', () => gsap.to({ v: slow }, { v: 0.25, duration: 0.6, onUpdate() { slow = this.targets()[0].v; } }));
track.addEventListener('pointerleave', () => gsap.to({ v: slow }, { v: 1, duration: 0.6, onUpdate() { slow = this.targets()[0].v; } }));
lenis.on('scroll', ({ velocity }) => {
  if (Math.abs(velocity) > 0.5) dir = velocity > 0 ? -1 : 1;
  boost = Math.min(Math.abs(velocity) * 0.6, 14);
});
gsap.ticker.add((_, dt) => {
  const w = set.offsetWidth;
  if (!w || reduce) return;
  boost *= 0.92;
  shoutX += dir * (1.1 + boost) * slow * (dt / 16.7);
  shoutX = ((shoutX % w) - w) % w;
  track.style.transform = `translate3d(${shoutX}px,0,0)`;
});

/* ---------- drinks carousel: arrows, swipe, endless loop ---------- */
const row = document.querySelector('.drinks__row');
const originals = [...row.children];
const N = originals.length;
for (let k = 0; k < 4; k++) originals.forEach((li) => {
  const c = li.cloneNode(true);
  c.setAttribute('aria-hidden', 'true');
  c.querySelectorAll('img').forEach((im) => (im.alt = ''));
  row.appendChild(c);
});
let index = N * 2; // start in the middle set so both directions have room
const pitch = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
const place = () => gsap.set(row, { x: -index * pitch() });
place();
addEventListener('resize', place);
function go(d) {
  index += d;
  gsap.to(row, {
    x: -index * pitch(), duration: reduce ? 0 : 0.9, ease: 'back.out(1.3)', overwrite: true,
    onComplete() { index = N * 2 + (((index - N * 2) % N) + N) % N; place(); },
  });
  if (!reduce) gsap.fromTo([...row.children].slice(index - 1, index + 4), { rotation: d * 7 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.4)', stagger: 0.05, overwrite: 'auto' });
}
document.querySelectorAll('.arrow').forEach((b) => b.addEventListener('click', () => {
  go(b.classList.contains('arrow--next') ? 1 : -1);
  b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump');
}));
document.querySelector('.drinks').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});
let downX = null;
row.addEventListener('dragstart', (e) => e.preventDefault());
row.addEventListener('pointerdown', (e) => { downX = e.clientX; });
addEventListener('pointerup', (e) => {
  if (downX === null) return;
  const dx = e.clientX - downX; downX = null;
  if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
});

/* ---------- burger (mobile) ---------- */
const nav = document.querySelector('.nav');
document.querySelector('.nav__burger').addEventListener('click', (e) => {
  const open = nav.classList.toggle('is-open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('.nav__link, .nav__cta').forEach((a) => a.addEventListener('click', () => nav.classList.remove('is-open')));

/* ---------- motion ---------- */
document.fonts.ready.then(() => {
  ScrollTrigger.refresh();
  if (reduce) return;

  // page intro
  const heroA = jellies.find((j) => j.el.classList.contains('hero__title--a'));
  const heroB = jellies.find((j) => j.el.classList.contains('hero__title--b'));
  gsap.timeline({ defaults: { ease: 'back.out(2.2)' } })
    .from('.nav__rule', { scaleX: 0, duration: 1.1, ease: 'power3.inOut' }, 0)
    .from('.nav__logo', { y: -40, rotation: -20, scale: 0.4, autoAlpha: 0, duration: 0.9 }, 0.1)
    .from(gsap.utils.toArray('.nav__link, .nav__cta').filter((e) => e.offsetParent), { y: -30, autoAlpha: 0, stagger: 0.06, duration: 0.6, clearProps: 'all' }, 0.2)
    .from(heroA.split.chars, { yPercent: 120, rotation: () => rand(-30, 30), autoAlpha: 0, stagger: 0.035, duration: 0.8 }, 0.25)
    .from('.hero__img', { clipPath: 'inset(40% 30% 40% 30% round 40px)', duration: 1.2, ease: 'expo.out' }, 0.45)
    .from('.hero__img img', { scale: 1.3, duration: 1.6, ease: 'expo.out' }, 0.45)
    .from(heroB.split.chars, { yPercent: 120, rotation: () => rand(-30, 30), autoAlpha: 0, stagger: 0.035, duration: 0.8 }, 0.8)
    .from('[data-rise]', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' }, 0.7);

  // hero photo drifts slower than the page
  gsap.to('.hero__img img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // the orange sun rises
  gsap.fromTo('.sellers__sun', { scale: 0.55, yPercent: 18 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.sellers', start: 'top bottom', end: 'top 25%', scrub: true } });
  const sellH = jellies.find((j) => j.el.closest('.sellers__head'));
  onView('.sellers__head', gsap.from(sellH.split.chars, { yPercent: 110, rotation: () => rand(-25, 25), autoAlpha: 0, stagger: 0.03, duration: 0.8, ease: 'back.out(2.4)' }));
  onView('.sellers__head', gsap.from('.sticker--yum', { scale: 0, rotation: -120, duration: 0.9, delay: 0.5, ease: 'back.out(2.5)' }));
  gsap.to('.sticker--yum', { y: -6, rotation: 3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // dishes drop onto the table
  gsap.utils.toArray('.dish').forEach((d, i) => {
    onView(d, gsap.from(d, { y: 120, rotation: rand(-8, 8), scale: 0.85, autoAlpha: 0, duration: 0.9, delay: (i % 3) * 0.1, ease: 'back.out(1.6)', clearProps: 'rotation,scale' }), 'top 92%');
  });
  onView('.sellers__cta', gsap.from('.sellers__cta', { scale: 0, rotation: 15, duration: 0.7, ease: 'back.out(2.5)', clearProps: 'transform' }), 'top 95%');

  // polaroids get tossed onto the green
  gsap.utils.toArray('.polaroid').forEach((p, i) => {
    onView('.polaroids', gsap.from(p, { y: -260, x: rand(-80, 80), rotation: rand(-50, 50), autoAlpha: 0, duration: 1, delay: i * 0.12, ease: 'back.out(1.4)', clearProps: 'transform,opacity,visibility' }), 'top 75%');
  });
  const shopH = jellies.find((j) => j.el.classList.contains('shop__title'));
  onView('.shop__body', gsap.from(shopH.split.chars, { yPercent: 110, rotation: () => rand(-25, 25), autoAlpha: 0, stagger: 0.025, duration: 0.8, ease: 'back.out(2.4)' }));
  onView('.shop__side', gsap.from('.shop__side > *', { y: 30, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' }));

  // drinks pop up
  [...row.children].slice(index, index + 4).forEach((d, i) => {
    onView('.drinks', gsap.timeline({ delay: i * 0.12 })
      .from(d.querySelector('.drink__star'), { scale: 0, duration: 0.9, ease: 'back.out(2)' })
      .from(d.querySelector('.drink__person'), { yPercent: 40, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)', clearProps: 'transform' }, 0.15)
      .from(d.querySelector('.drink__tag'), { y: 40, rotation: -8, autoAlpha: 0, duration: 0.7, ease: 'back.out(2)', clearProps: 'transform' }, 0.3), 'top 80%');
  });
  onView('.drinks', gsap.from('.arrow', { scale: 0, rotation: -90, stagger: 0.1, duration: 0.7, delay: 0.5, ease: 'back.out(2.5)', clearProps: 'transform' }), 'top 80%');

  // the arch opens up
  gsap.fromTo('.arch__frame', { clipPath: 'inset(30% 22% 0% 22% round 50% 50% 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50% 50% 0 0)', ease: 'none', scrollTrigger: { trigger: '.arch', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.fromTo('.arch__frame img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.arch', start: 'top bottom', end: 'bottom top', scrub: true } });

  // footer word stomps in
  onView('.footer', gsap.from(keys.chars, { yPercent: 70, autoAlpha: 0, stagger: 0.06, duration: 0.9, ease: 'back.out(2)' }), 'top 70%');
});
