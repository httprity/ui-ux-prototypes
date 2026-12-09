import { $, $$, gsap, motion, fine, onView, popIn, dropCards, jelly, cardHTML, wireCards, flyToCart, sprinkles, toast } from './shell.js';
import { products, byId } from './data.js';

const p = byId(new URLSearchParams(location.search).get('id') || 'brownie-chocobar');
document.title = `${p.name} | Scoops`;
const img = $('[data-pdp-img]');
img.src = `/img/${p.img}.webp`;
img.alt = p.name;
$('[data-pdp-name]').textContent = p.name;
$('[data-pdp-desc]').textContent = p.blurb;
$('[data-sku]').textContent = `SC${String(products.indexOf(p) * 317 + 2356).padStart(4, '0')}`;

/* size + quantity drive the price */
let size = 1, qty = 1;
const priceEl = $('[data-pdp-price]');
const showPrice = () => { priceEl.textContent = `$${(p.price * size * qty).toFixed(2)}`; };
showPrice();
$$('[data-size]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-size]').forEach((x) => x.setAttribute('aria-checked', x === b));
  size = +b.dataset.size;
  showPrice();
  if (motion) {
    gsap.to(img, { scale: size > 1 ? 1.12 : 1, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    gsap.fromTo(priceEl, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(3)' });
  }
}));
const qtyOut = $('[data-qty-out]');
$$('[data-qty]').forEach((b) => b.addEventListener('click', () => {
  qty = Math.max(1, Math.min(20, qty + +b.dataset.qty));
  qtyOut.textContent = qty;
  showPrice();
  if (motion) gsap.fromTo(qtyOut, { y: +b.dataset.qty > 0 ? 12 : -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(3)' });
}));
$('[data-add-main]').addEventListener('click', (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  sprinkles(r.left + r.width / 2, r.top + r.height / 2, 30, 1.3);
  flyToCart(img, { id: p.id, name: p.name, price: +(p.price * size).toFixed(2), size: size > 1 ? 'Large' : 'Regular', qty });
});

/* wishlist heart bursts into little hearts */
const wish = $('[data-wish]');
wish.addEventListener('click', () => {
  const on = wish.getAttribute('aria-pressed') !== 'true';
  wish.setAttribute('aria-pressed', on);
  $('span', wish).textContent = on ? 'In your Wishlist' : 'Add to Wishlist';
  if (!on || !motion) return;
  const r = $('svg', wish).getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const h = document.createElement('i');
    h.className = 'heart-bit';
    h.style.left = `${r.left + r.width / 2 - 7}px`; h.style.top = `${r.top + r.height / 2 - 6}px`;
    document.body.appendChild(h);
    const a = (i / 9) * Math.PI * 2;
    gsap.to(h, { x: Math.cos(a) * 60, y: Math.sin(a) * 60 - 20, scale: gsap.utils.random(0.6, 1.3), rotation: gsap.utils.random(-40, 40), opacity: 0, duration: 0.9, ease: 'power2.out', onComplete: () => h.remove() });
  }
  toast('Saved to your wishlist!');
});

/* the product tilts in 3D under the pointer and floats */
if (motion) {
  gsap.from(img, { y: 120, rotation: -25, scale: 0.6, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.55)', delay: 0.2 });
  gsap.from('.pdp__info > *', { x: 40, opacity: 0, duration: 0.8, stagger: 0.06, delay: 0.3, ease: 'back.out(1.8)', clearProps: 'all' });
  const box = $('[data-tilt]');
  const holder = document.createElement('div');
  img.replaceWith(holder);
  holder.appendChild(img);
  gsap.to(holder, { y: -14, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  if (fine) {
    const rx = gsap.quickTo(holder, 'rotationX', { duration: 0.7, ease: 'power3' });
    const ry = gsap.quickTo(holder, 'rotationY', { duration: 0.7, ease: 'power3' });
    const rz = gsap.quickTo(holder, 'rotation', { duration: 0.7, ease: 'power3' });
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      ry(nx * 26); rx(-ny * 20); rz(nx * 8);
    });
    box.addEventListener('pointerleave', () => { rx(0); ry(0); rz(0); });
  }
  /* poke it: it wobbles */
  box.addEventListener('click', (e) => {
    sprinkles(e.clientX, e.clientY, 16, 1);
    gsap.fromTo(img, { scaleX: 1.15, scaleY: 0.85 }, { scaleX: 1, scaleY: 1, duration: 0.9, ease: 'elastic.out(1.3, 0.3)' });
  });
}

/* reviews: a drag-to-scroll strip that also drifts on its own */
const reviews = [
  ['Absolutely delicious!', 'Incredibly crunchy shell and super creamy inside. I’d buy this again.', 'Mia K.', '#f49ab0', 5],
  ['My new favorite dessert!', 'Rich, fudgy, and satisfying. The chocolate shell snaps perfectly and the brownie flavor really stands out.', 'Emma R.', '#a99be0', 4.5],
  ['Perfect after school treat', 'Loved the balance of chocolate and vanilla. I only wish it came in a bigger pack!', 'Leo T.', '#ffc857', 4.5],
  ['Tastes like summer', 'Grabbed one on a hot day and it was gone in minutes. The nuts are a lovely crunch.', 'Ava S.', '#a8e6cf', 5],
  ['Worth every penny', 'You can taste the real cocoa. My kids fight over the last one every time.', 'Noah P.', '#7b4a33', 5],
];
const track = $('.reviews__track');
const one = reviews.map(([h, t, n, c, s]) => `<article class="review"><div class="stars" aria-label="${s} out of 5 stars"><i></i><i></i><i></i><i></i><i></i><span>( ${s} )</span></div><h3 class="display">${h}</h3><p>${t}</p><div class="review__who"><i style="--c:${c}">${n[0]}</i><div><b>${n}</b><span>Customer</span></div></div></article>`).join('');
track.innerHTML = one + one;
$$('.review', track).forEach((r, i) => { if (i >= reviews.length) r.setAttribute('aria-hidden', 'true'); });
{
  let x = -260, drag = null, vx = 0;
  const vp = $('[data-reviews]');
  const half = () => track.scrollWidth / 2;
  vp.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, start: x }; vp.setPointerCapture(e.pointerId); });
  vp.addEventListener('pointermove', (e) => { if (!drag) return; const nx = drag.start + (e.clientX - drag.x); vx = nx - x; x = nx; });
  const up = () => { drag = null; };
  vp.addEventListener('pointerup', up);
  vp.addEventListener('pointercancel', up);
  let hover = false;
  vp.addEventListener('pointerenter', () => { hover = true; });
  vp.addEventListener('pointerleave', () => { hover = false; });
  const tick = (t, dt = 16.7) => {
    if (!drag) { x += vx; vx *= 0.93; if (motion && !hover) x -= 0.5 * (dt / 16.7); }
    const h = half();
    if (x <= -h) x += h;
    if (x > 0) x -= h;
    track.style.transform = `translate3d(${x}px,0,0)`;
  };
  gsap.ticker.add(tick);
}

/* explore more */
const ex = $('[data-cards="explore"]');
ex.innerHTML = products.filter((x) => x.id !== p.id).slice(2, 5).map((x, i) => cardHTML(x, i)).join('');
wireCards(ex);
if (motion) { const exCards = $$('.card', ex); gsap.set(exCards, { opacity: 0 }); onView(ex, () => dropCards(exCards)); }
$$('[data-split]').forEach((el) => popIn(el));
jelly($('[data-pdp-name]'));
