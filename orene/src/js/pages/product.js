import { byId, PRODUCTS } from '../store.js';
import { cardHTML } from '../shell.js';
import { icons, stars } from '../icons.js';
import { pdpHTML, initPdp } from './pdp.js';
import { gsap, lockScroll, refreshMotion, reduced } from '../motion.js';

const id = new URLSearchParams(location.search).get('id');
const p = byId(id) || byId('aurelia-mesh');
const GALLERY = { Aurelia: '/assets/model-gold.webp', Noir: '/assets/shop-her.webp', Classique: '/assets/model-white.webp', 'Élan': '/assets/model-stripes.webp' };

const SEED = [
  { r: 5, title: '“Even more beautiful in person.”', body: 'The finishing is incredibly refined and the mesh bracelet feels substantial without being heavy. It has quickly become the watch I reach for most often.', name: 'Amelia R.' },
  { r: 5, title: '“Understated and elegant.”', body: 'Exactly what I wanted—minimal enough for everyday wear while still feeling special when dressed up. The proportions are beautiful.', name: 'Sophia M.' },
  { r: 5, title: '“The details make the difference.”', body: 'Beautifully balanced, comfortable on the wrist, and exceptionally refined. Every detail feels considered.', name: 'Nadia K.' },
];
const KEY = 'orene-reviews-' + p.id;
const loadReviews = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

const reviewHTML = (rv) => `
  <article class="review" data-reveal="24">
    <div class="review__top">${stars(rv.r)}<span>Verified Buyer</span></div>
    <h3>${rv.title}</h3>
    <p>${rv.body}</p>
    <span class="review__name">${rv.name}</span>
  </article>`;

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function render() {
  document.title = `${p.name} — ORÉNE`;
  document.querySelector('[data-pdp-slot]').outerHTML = pdpHTML(p, { tag: 'h1', gallery: [GALLERY[p.collection]] });
  document.querySelector('[data-name]').textContent = p.name;
  const rows = [
    ['Collection', p.collection], ['Reference', p.ref], ['SKU', p.sku], ['Movement', p.movement], ['Case Material', p.caseMat],
    ['Case Diameter', p.size + ' mm'], ['Case Thickness', p.thickness], ['Dial', p.dial], ['Crystal', 'Sapphire Crystal'],
    ['Strap', p.strap === 'Mesh' ? 'Stainless-Steel Mesh' : 'Stainless-Steel Bracelet'], ['Clasp', 'Adjustable Deployment Clasp'],
    ['Water Resistance', '5 ATM / 50 metres'], ['Warranty', '2-Year International Warranty'],
  ];
  document.querySelector('[data-spec]').innerHTML = rows.map(([k, v]) => `<div class="spec__row" data-spec-row><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  document.querySelector('[data-avg-stars]').innerHTML = stars(5);
  const all = [...loadReviews(), ...SEED];
  document.querySelector('[data-review-list]').innerHTML = all.map(reviewHTML).join('');
  document.querySelector('[data-review-count]').textContent = 44 + all.length;
  const more = PRODUCTS.filter((x) => x.id !== p.id && x.img !== p.img).slice(0, 2);
  document.querySelector('[data-grid="more"]').innerHTML = [...more, PRODUCTS.find((x) => x.id !== p.id && x.img === p.img) || PRODUCTS[0]].map((x) => cardHTML(x)).join('');
  document.querySelector('[data-icon="close"]').innerHTML = icons.close;
  document.querySelector('[data-rate]').innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" data-rate-val="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${icons.star}</button>`).join('');
}

export function animate() {
  initPdp(document.querySelector('[data-pdp-root]'));

  // Spec rows: each hairline draws in, then label/value rise.
  if (!reduced) {
    document.querySelectorAll('[data-spec-row]').forEach((row) => {
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 94%' } })
        .fromTo(row, { '--draw': 0 }, { '--draw': 1, duration: 1.3, ease: 'expo.inOut' })
        .fromTo(row.children, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0.25);
    });
    // Stars fill one by one on the score.
    gsap.from('.reviews__score .star-fill', { opacity: 0, stagger: 0.12, duration: 0.4, scrollTrigger: { trigger: '.reviews__score', start: 'top 90%' } });
  }

  // Review modal.
  const modal = document.querySelector('[data-modal]');
  const panel = modal.querySelector('.modal__panel');
  const form = modal.querySelector('[data-review-form]');
  let rating = 5;
  const paintRate = (n) => modal.querySelectorAll('[data-rate-val]').forEach((b) => b.querySelector('.star-fill').style.opacity = Number(b.dataset.rateVal) <= n ? 1 : 0);
  paintRate(rating);
  modal.querySelectorAll('[data-rate-val]').forEach((b) => {
    b.addEventListener('mouseenter', () => paintRate(Number(b.dataset.rateVal)));
    b.addEventListener('click', () => { rating = Number(b.dataset.rateVal); paintRate(rating); gsap.fromTo(b, { scale: 1.4 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }); });
  });
  modal.querySelector('[data-rate]').addEventListener('mouseleave', () => paintRate(rating));

  const open = () => {
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); lockScroll(true);
    gsap.fromTo(modal.querySelector('.modal__bg'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
    gsap.fromTo(panel, { y: 60, autoAlpha: 0, clipPath: 'inset(10% 0% 10% 0%)' }, { y: 0, autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out' });
    setTimeout(() => form.querySelector('input').focus(), 200);
  };
  const close = () => {
    gsap.to(panel, { y: 40, autoAlpha: 0, duration: 0.4, ease: 'power3.in' });
    gsap.to(modal.querySelector('.modal__bg'), { autoAlpha: 0, duration: 0.4, delay: 0.1, onComplete: () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); } });
    lockScroll(false);
  };
  document.querySelector('[data-review-open]').addEventListener('click', open);
  modal.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) close(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach((f) => {
      const bad = !f.value.trim();
      f.closest('.field').classList.toggle('is-error', bad);
      if (bad) { ok = false; gsap.fromTo(f, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }); }
    });
    if (!ok) return;
    const rv = { r: rating, title: `“${esc(form.title.value.trim())}”`, body: esc(form.body.value.trim()), name: esc(form.name.value.trim()) };
    localStorage.setItem(KEY, JSON.stringify([rv, ...loadReviews()]));
    const list = document.querySelector('[data-review-list]');
    list.insertAdjacentHTML('afterbegin', reviewHTML(rv).replace('data-reveal="24"', ''));
    const countEl = document.querySelector('[data-review-count]');
    countEl.textContent = Number(countEl.textContent) + 1;
    form.reset(); rating = 5; paintRate(5);
    close();
    gsap.from(list.firstElementChild, { height: 0, autoAlpha: 0, paddingTop: 0, paddingBottom: 0, duration: 1, ease: 'expo.inOut', delay: 0.3 });
    refreshMotion(list);
  });
}
