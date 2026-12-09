import { $, $$, gsap, motion, fine, isMobile, U, onView, popIn, dropCards, jelly, draggable, magnet, sprinkles, cardHTML, wireCards, ic, lenis } from './shell.js';
import { products, byId } from './data.js';
import { DRIP_TOP, DRIP_BOTTOM } from './drips.js';

/* ───────── hero ───────── */
const heroImg = $('.hero__media img');
const title = $('.hero__title');
popIn(title, 0.35);
jelly(title);
if (motion) {
  gsap.from(heroImg, { scale: 1.12, duration: 1.8, ease: 'power3.out', transformOrigin: '50% 100%' });
  gsap.from('.hero__lede', { y: 30, opacity: 0, duration: 1, delay: 0.9, ease: 'power3.out', clearProps: 'all' });
  gsap.from('.blob-btn', { scale: 0, rotation: -160, duration: 1.4, delay: 1, ease: 'elastic.out(1, 0.45)' });
}

/* the "shop now" badge spins non-stop (CSS); hovering spins it faster and squishes it */
if (motion) {
  const btn = $('.blob-btn');
  const shape = $('.blob-btn__shape', btn);
  const spin = gsap.to(shape, { rotation: 360, duration: 14, ease: 'none', repeat: -1 });
  btn.addEventListener('pointerenter', () => { gsap.to(spin, { timeScale: 5, duration: 0.5, ease: 'power2.out' }); gsap.fromTo(btn, { scaleX: 1.15, scaleY: 0.88 }, { scaleX: 1, scaleY: 1, duration: 0.9, ease: 'elastic.out(1.2, 0.35)' }); });
  btn.addEventListener('pointerleave', () => gsap.to(spin, { timeScale: 1, duration: 1.2, ease: 'power2.out' }));
}

/* ───────── best sellers ───────── */
const sellers = $('[data-cards="sellers"]');
const pick = ['triple-chocolate', 'brownie-chocobar', 'vanilla-sundae', 'choco-swirl-cone', 'strawberry-swirl-cone', 'blueberry-cheesecake'];
sellers.innerHTML = pick.map((id, i) => cardHTML(byId(id), i)).join('');
wireCards(sellers);
$$('[data-split]').forEach((el) => { if (el !== title && !el.closest('.hero')) popIn(el); });
if (motion) {
  const cards = $$('.card', sellers);
  gsap.set(cards, { opacity: 0 });
  onView(sellers, () => dropCards(cards));
}

/* ───────── drips: the cream edge melts and wobbles like real ice cream ───────── */
function dripPath(ys, H, top, t, amp, pull) {
  const step = 1440 / (ys.length - 1);
  const pts = ys.map((y, i) => {
    const wob = Math.sin(t * 1.3 + i * 0.45) * amp + Math.sin(t * 0.7 + i * 0.13) * amp * 0.8;
    const melt = top ? y + (y - 60) * pull : y + (y - 160) * pull;
    return [i * step, Math.max(0, Math.min(H, melt + wob))];
  });
  let d = top ? `M0 0L${pts[0][0]} ${pts[0][1]}` : `M0 ${H}L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (top ? 'L1440 0Z' : `L1440 ${H}Z`);
}
const drips = [
  { path: $('.drip--top path'), ys: DRIP_TOP, H: 290, top: true, pull: 0, sec: '.crafted' },
  { path: $('.drip--bottom path'), ys: DRIP_BOTTOM, H: 240, top: false, pull: 0, sec: '.open' },
];
drips.forEach((d) => d.path.setAttribute('d', dripPath(d.ys, d.H, d.top, 0, 0, 0)));
if (motion) {
  drips.forEach((d) => {
    /* drips stretch as the section scrolls past, then settle back */
    gsap.to(d, { pull: 0.22, ease: 'none', scrollTrigger: { trigger: d.sec, start: d.top ? 'top bottom' : 'bottom bottom', end: d.top ? 'top 20%' : 'bottom 10%', scrub: 1 } });
  });
  gsap.ticker.add((t) => drips.forEach((d) => d.path.setAttribute('d', dripPath(d.ys, d.H, d.top, t, 3.2, d.pull))));
}

/* ───────── polaroids: drag them around, they spring back ───────── */
$$('[data-drag]').forEach((el) => draggable(el));
if (motion) {
  const front = $('.polaroid--front');
  const back = $('.polaroid--back');
  gsap.set([front, back], { rotation: (i) => (i ? -3 : -8.57) });
  onView('.polaroids', () => {
    gsap.from(back, { x: 120, y: -60, rotation: 12, opacity: 0, duration: 1.2, ease: 'elastic.out(1, 0.6)' });
    gsap.from(front, { x: -160, y: 80, rotation: -30, opacity: 0, duration: 1.3, delay: 0.1, ease: 'elastic.out(1, 0.55)' });
  });
  /* hovering the stack fans the back photo out */
  const stack = $('.polaroids');
  stack.addEventListener('pointerenter', () => gsap.to(back, { rotation: 6, x: 40, y: -18, duration: 0.7, ease: 'back.out(2)' }));
  stack.addEventListener('pointerleave', () => gsap.to(back, { rotation: -3, x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' }));
  gsap.from('.crafted__lede, .crafted__copy .pill', { y: 40, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.crafted__copy', start: 'top 75%' }, clearProps: 'all' });
}

/* ───────── categories ───────── */
if (motion) {
  const cats = $$('.cat');
  gsap.set($$('.cat__img'), { scale: 0, rotation: -120 });
  onView('.cats__row', () => {
    gsap.from(cats, { y: 90, opacity: 0, duration: 1, stagger: 0.1, ease: 'back.out(1.6)', clearProps: 'all' });
    gsap.to($$('.cat__img'), { scale: 1, rotation: 0, duration: 1.2, stagger: 0.1, delay: 0.25, ease: 'elastic.out(1, 0.5)', clearProps: 'all' });
  });
  const heart = $('.cats__heart');
  gsap.to(heart, { scale: 1.22, duration: 0.32, repeat: -1, yoyo: true, repeatDelay: 0.5, ease: 'power2.inOut', transformOrigin: '50% 60%' });
  heart.parentElement.addEventListener('pointerenter', () => {
    const r = heart.getBoundingClientRect();
    sprinkles(r.left + r.width / 2, r.top + r.height / 2, 14, 0.8);
  });
}

/* ───────── customise: parallax photo ───────── */
if (motion) {
  gsap.fromTo('.custom__media', { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.custom', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.custom__copy p, .custom__btn', { y: 30, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'back.out(2)', scrollTrigger: { trigger: '.custom', start: 'top 60%' }, clearProps: 'all' });
}

/* ───────── newly dropped: a swipeable tub carousel ───────── */
/* tubs only: the bar and sundae photos don't fit the tub-sized slots */
const drops = ['blueberry-cheesecake', 'triple-chocolate', 'strawberry-shortcake'].map(byId);
const track = $('.drops__track');
const sticker = $('.drops__sticker');
const desc = $('.drops__desc');
track.innerHTML = drops.map((p) => `<a class="tub" href="product.html?id=${p.id}" draggable="false" aria-label="${p.name}"><img src="/img/${p.img}.webp" alt="" draggable="false" /></a>`).join('');
const tubs = $$('.tub', track);
let cur = 1;
const slot = (rel) => {
  const m = isMobile();
  const off = m ? 150 : 450;
  const u = U();
  if (rel === 0) return { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, zIndex: 3 };
  if (Math.abs(rel) === 1) return { x: rel * off * u, y: (m ? -10 : -24) * u, scale: 0.738, rotation: rel * 4, opacity: 1, zIndex: 2 };
  return { x: Math.sign(rel) * off * 1.8 * u, y: -40 * u, scale: 0.5, rotation: rel * 8, opacity: 0, zIndex: 1 };
};
function layout(animate = true) {
  const n = tubs.length;
  tubs.forEach((t, i) => {
    let rel = i - cur;
    if (rel > n / 2) rel -= n;
    if (rel < -n / 2) rel += n;
    const s = slot(rel);
    t.setAttribute('tabindex', rel === 0 ? '0' : '-1');
    t.style.zIndex = s.zIndex;
    if (animate && motion) gsap.to(t, { ...s, duration: 0.9, ease: 'elastic.out(1, 0.7)', overwrite: 'auto' });
    else gsap.set(t, s);
  });
  const p = drops[cur];
  const words = p.name.split(' ');
  const label = words.length > 1 ? `${words.slice(0, -1).join(' ')}<br>${words.at(-1)}` : p.name;
  if (motion && animate) {
    gsap.timeline()
      .to([sticker, desc], { scale: 0.4, opacity: 0, rotation: -20, duration: 0.18, ease: 'power2.in' })
      .add(() => { sticker.innerHTML = label; desc.textContent = p.blurb; })
      .to([sticker, desc], { scale: 1, opacity: 1, rotation: (i) => (i ? 0 : -8), duration: 0.8, ease: 'elastic.out(1.1, 0.45)' });
  } else { sticker.innerHTML = label; desc.textContent = p.blurb; }
}
const go = (dir) => { cur = (cur + dir + tubs.length) % tubs.length; layout(); };
$('.drops__arrow--prev').addEventListener('click', () => go(-1));
$('.drops__arrow--next').addEventListener('click', () => go(1));
track.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
/* swipe / drag */
let dx0 = null, moved = 0;
track.addEventListener('pointerdown', (e) => { dx0 = e.clientX; moved = 0; });
addEventListener('pointermove', (e) => {
  if (dx0 === null) return;
  moved = e.clientX - dx0;
  if (motion) gsap.to(tubs[cur], { x: moved * 0.4, rotation: moved * 0.03, duration: 0.3, overwrite: 'auto' });
});
addEventListener('pointerup', () => {
  if (dx0 === null) return;
  dx0 = null;
  if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1); else layout();
});
track.addEventListener('click', (e) => {
  if (Math.abs(moved) > 6) { e.preventDefault(); return; }
  const t = e.target.closest('.tub');
  const i = tubs.indexOf(t);
  if (i !== cur) { e.preventDefault(); cur = i; layout(); }
});
layout(false);
addEventListener('resize', () => layout(false));
if (motion) {
  /* the tub in front bobs gently, like it's floating */
  gsap.to(track, { y: -10, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.drops__blob--l', { rotation: 6, scale: 1.06, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '0 0' });
  gsap.to('.drops__blob--r', { rotation: -6, scale: 1.08, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '100% 50%' });
}

/* ───────── happiness tags: they dodge the pointer, and you can toss them ───────── */
const tags = $$('[data-tags] li');
if (motion) {
  const happy = $('.happy');
  gsap.fromTo('.happy__media img', { yPercent: -4, scale: 1.06 }, { yPercent: 4, scale: 1.06, ease: 'none', scrollTrigger: { trigger: happy, start: 'top bottom', end: 'bottom top', scrub: true } });
  tags.forEach((t, i) => {
    const r = parseFloat(t.style.getPropertyValue('--r'));
    gsap.set(t, { rotation: r });
    gsap.from(t, { scale: 0, rotation: r - 90, duration: 1, delay: 0.3 + i * 0.08, ease: 'elastic.out(1, 0.5)', scrollTrigger: { trigger: happy, start: 'top 55%' } });
    gsap.to(t, { yPercent: i % 2 ? -14 : 14, duration: 2 + i * 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  });
  if (fine) {
    const qx = tags.map((t) => gsap.quickTo(t, 'x', { duration: 0.6, ease: 'power3' }));
    const qy = tags.map((t) => gsap.quickTo(t, 'y', { duration: 0.6, ease: 'power3' }));
    happy.addEventListener('pointermove', (e) => {
      tags.forEach((t, i) => {
        if (t.dataset.held) return;
        const b = t.getBoundingClientRect();
        const cx = b.left + b.width / 2 - gsap.getProperty(t, 'x'), cy = b.top + b.height / 2 - gsap.getProperty(t, 'y');
        const dx = cx - e.clientX, dy = cy - e.clientY, dist = Math.hypot(dx, dy), R = 170;
        if (dist < R) { const f = (1 - dist / R) * 90; qx[i]((dx / dist) * f); qy[i]((dy / dist) * f); } else { qx[i](0); qy[i](0); }
      });
    });
    happy.addEventListener('pointerleave', () => tags.forEach((t, i) => { qx[i](0); qy[i](0); }));
  }
  tags.forEach((t) => {
    t.addEventListener('pointerdown', () => { t.dataset.held = 1; });
    t.addEventListener('pointerup', () => { delete t.dataset.held; sprinkles(t.getBoundingClientRect().left + t.offsetWidth / 2, t.getBoundingClientRect().top, 10, 0.7); });
    draggable(t);
  });
}

/* ───────── we are open: real opening hours ───────── */
const state = $('[data-open]');
const note = $('[data-open-note]');
function hours() {
  const now = new Date();
  const day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  const open = day >= 1 && day <= 6 && h >= 9 && h < 18;
  state.textContent = open ? 'Open' : 'Closed';
  state.classList.toggle('is-on', open);
  if (open) note.textContent = `Closing in ${Math.floor(18 - h)}h ${Math.round(((18 - h) % 1) * 60)}m. Come grab a cone!`;
  else note.textContent = day === 0 || (day === 6 && h >= 18) ? 'Back Monday at 9:00. Dream of sprinkles.' : 'We open at 9:00. Dream of sprinkles.';
}
hours();
setInterval(hours, 60000);
if (motion) {
  onView('.open__info', () => {
    gsap.from('.open__we', { scale: 2.2, opacity: 0, duration: 1, ease: 'expo.out' });
    gsap.from('.open__card', { y: 60, rotation: 6, opacity: 0, duration: 1, delay: 0.15, ease: 'elastic.out(1, 0.6)', clearProps: 'all' });
    gsap.from('.open__state', { scale: 0, rotation: -25, duration: 1, delay: 0.35, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
  });
  gsap.from('.polaroid--shop', { x: -120, rotation: -24, opacity: 0, duration: 1.2, ease: 'elastic.out(1, 0.6)', scrollTrigger: { trigger: '.open', start: 'top 70%' } });
  state.addEventListener('pointerenter', () => { const r = state.getBoundingClientRect(); sprinkles(r.left + r.width / 2, r.top + r.height / 2, 22, 1.2); });
}

/* ───────── gallery: photos drift in, tilt alternately on hover ───────── */
$$('.gallery figure').forEach((f, i) => f.style.setProperty('--rot', `${i % 2 ? 2 : -2}deg`));
if (motion) {
  gsap.from('.gallery figure', { y: 140, rotation: (i) => (i % 2 ? 6 : -6), opacity: 0, duration: 1.1, stagger: 0.09, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.gallery', start: 'top 80%' }, clearProps: 'all' });
}

/* ───────── ORDER NOW marquee: follows your scroll speed and direction ───────── */
const row = $('.marquee__row');
const popFill = `<svg class="f" viewBox="0 0 34 46" aria-hidden="true">${ic.pop}</svg>`;
const popLine = `<svg class="l" viewBox="0 0 34 46" aria-hidden="true"><path d="M17 2c5 0 9 3.6 9 8.4V26a3 3 0 0 1-3 3h-4.2v9.3a2.8 2.8 0 0 1-5.6 0V29H11a3 3 0 0 1-3-3V10.4C8 5.6 12 2 17 2z"/></svg>`;
const unit = `<span class="marquee__item"><span>Order now</span>${popFill}<span class="o">Order now</span>${popLine}</span>`;
row.innerHTML = unit.repeat(6);
if (motion) {
  const half = () => row.scrollWidth / 2;
  let x = 0, dir = -1, boost = 0;
  if (lenis) lenis.on('scroll', ({ velocity }) => { boost = Math.min(Math.abs(velocity) * 0.9, 26); if (velocity) dir = velocity > 0 ? -1 : 1; });
  let hover = false;
  $('.marquee').addEventListener('pointerenter', () => { hover = true; });
  $('.marquee').addEventListener('pointerleave', () => { hover = false; });
  const pops = $$('svg', row);
  gsap.ticker.add((t, dt) => {
    const speed = (hover ? 0.4 : 1.6) + boost;
    boost *= 0.92;
    x += dir * speed * (dt / 16.7);
    const h = half();
    if (x <= -h) x += h;
    if (x > 0) x -= h;
    row.style.transform = `translate3d(${x}px,0,0)`;
  });
  pops.forEach((s, i) => gsap.to(s, { rotation: i % 2 ? 14 : -14, duration: 0.6 + (i % 3) * 0.15, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 80%' }));
}
