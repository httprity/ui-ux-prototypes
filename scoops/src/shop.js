import { $, $$, gsap, motion, popIn, dropCards, jelly, cardHTML, wireCards } from './shell.js';
import { products } from './data.js';

popIn($('.banner__title'), 0.3);
jelly($('.banner__title'));
if (motion) {
  gsap.from('.banner__media img', { scale: 1.15, duration: 1.8, ease: 'power3.out' });
  gsap.to('.banner__media img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.banner', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.filters', { x: -60, opacity: 0, duration: 1, delay: 0.3, ease: 'back.out(1.6)', clearProps: 'all' });
}

/* the shop shows the menu three times over so the grid feels full (ids stay unique per card) */
const list = [...products, ...products.slice(0, 5)].map((p, i) => ({ ...p, key: `${p.id}-${i}`, order: i }));
const grid = $('[data-cards="shop"]');
const empty = $('[data-empty]');
const count = $('[data-count]');
const min = $('[data-min]'), max = $('[data-max]');
const out = $('[data-range-out]');
const range = $('[data-range]');
const sortSel = $('[data-sort]');

const params = new URLSearchParams(location.search);
if (params.get('cat')) {
  const box = $(`[data-filter="cat"] input[value="${params.get('cat')}"]`);
  if (box) box.checked = true;
}

const checked = (k) => $$(`[data-filter="${k}"] input:checked`).map((i) => i.value);
let first = true;
function apply() {
  let lo = +min.value, hi = +max.value;
  if (lo > hi) [lo, hi] = [hi, lo];
  out.textContent = `$${lo} - $${hi}`;
  range.style.setProperty('--a', `${(lo / 50) * 100}%`);
  range.style.setProperty('--b', `${(hi / 50) * 100}%`);
  const fl = checked('flavour'), ct = checked('cat');
  let rows = list.filter((p) => p.price >= lo && p.price <= hi && (!fl.length || fl.includes(p.flavour)) && (!ct.length || ct.includes(p.cat)));
  const s = sortSel.value;
  rows.sort((a, b) => (s === 'low' ? a.price - b.price : s === 'high' ? b.price - a.price : s === 'az' ? a.name.localeCompare(b.name) : a.order - b.order));

  const old = $$('.card', grid);
  const draw = () => {
    grid.innerHTML = rows.map((p, i) => cardHTML(p, i)).join('');
    wireCards(grid);
    empty.hidden = rows.length > 0;
    count.innerHTML = `Showing <b>${rows.length ? 1 : 0} - ${rows.length}</b> out of <b>${rows.length}</b> Products`;
    if (!motion) return;
    const cards = $$('.card', grid);
    dropCards(cards, first ? 0.35 : 0);
    first = false;
  };
  if (motion && old.length) gsap.to(old, { scale: 0.8, opacity: 0, y: 30, duration: 0.2, stagger: 0.02, ease: 'power2.in', onComplete: draw });
  else draw();
}
$$('.filters input').forEach((i) => i.addEventListener(i.type === 'range' ? 'input' : 'change', apply));
sortSel.addEventListener('change', apply);
$('[data-clear]').addEventListener('click', () => { $$('.checks input').forEach((i) => { i.checked = false; }); min.value = 0; max.value = 50; apply(); });
apply();

/* pager: decorative but lively */
$$('.pager button:not([aria-label])').forEach((b) => b.addEventListener('click', () => {
  $$('.pager button').forEach((x) => x.removeAttribute('aria-current'));
  b.setAttribute('aria-current', 'page');
  if (motion) gsap.fromTo(b, { rotation: -20, scale: 1.3 }, { rotation: 0, scale: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.4)' });
}));
