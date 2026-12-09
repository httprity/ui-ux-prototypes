import { PRODUCTS } from '../store.js';
import { cardHTML } from '../shell.js';
import { icons } from '../icons.js';
import { gsap, Flip, ScrollTrigger, initCardHover, reduced, lenis } from '../motion.js';

const OPTIONS = {
  collection: ['All', 'Aurelia', 'Noir', 'Classique', 'Élan'],
  size: ['All', '32', '34', '36', '38', '40'],
  movement: ['All', 'Automatic', 'Quartz'],
  strap: ['All', 'Mesh', 'Bracelet'],
  sort: ['Featured', 'Price: Low to High', 'Price: High to Low', 'Name: A–Z'],
};
const state = { collection: 'All', size: 'All', movement: 'All', strap: 'All', sort: 'Featured', page: 1 };
const PAGES = 3;

let grid;

function list() {
  let out = PRODUCTS.filter(
    (p) =>
      (state.collection === 'All' || p.collection === state.collection) &&
      (state.size === 'All' || String(p.size) === state.size) &&
      (state.movement === 'All' || p.movement === state.movement) &&
      (state.strap === 'All' || p.strap === state.strap)
  );
  // Prototype pagination: later pages show the catalog in a different order.
  if (state.page > 1) out = [...out.slice((state.page - 1) * 3), ...out.slice(0, (state.page - 1) * 3)];
  if (state.sort === 'Price: Low to High') out = [...out].sort((a, b) => a.price - b.price);
  if (state.sort === 'Price: High to Low') out = [...out].sort((a, b) => b.price - a.price);
  if (state.sort === 'Name: A–Z') out = [...out].sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

function paintGrid(animate) {
  const items = list();
  const flipState = animate && !reduced ? Flip.getState(grid.querySelectorAll('[data-card]')) : null;
  const existing = new Map([...grid.querySelectorAll('[data-card]')].map((el) => [el.dataset.id, el]));
  const frag = document.createDocumentFragment();
  items.forEach((p) => {
    let el = existing.get(p.id);
    if (!el) { const t = document.createElement('div'); t.innerHTML = cardHTML(p); el = t.firstElementChild; }
    existing.delete(p.id);
    frag.appendChild(el);
  });
  const leaving = [...existing.values()];
  grid.innerHTML = '';
  grid.appendChild(frag);
  if (!items.length) grid.insertAdjacentHTML('beforeend', `<p class="empty">No timepieces match these filters. <button class="u-link" data-reset>Clear all filters</button></p>`);
  document.querySelector('[data-count-label]').textContent = items.length;
  initCardHover(grid);

  if (flipState) {
    leaving.forEach((el) => grid.appendChild(el));
    Flip.from(flipState, {
      duration: 0.9,
      ease: 'expo.inOut',
      stagger: 0.03,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.9, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: 'expo.out', delay: 0.2 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.9, duration: 0.5, ease: 'power2.in' }),
      onComplete: () => { leaving.forEach((el) => el.remove()); ScrollTrigger.refresh(); },
    });
  }
}

function paintChips() {
  const chips = document.querySelector('[data-chips]');
  const active = ['collection', 'size', 'movement', 'strap'].filter((k) => state[k] !== 'All');
  chips.innerHTML = active.map((k) => `<button class="chip" data-chip="${k}">${k === 'size' ? state[k] + ' mm' : state[k]} ×</button>`).join('');
  gsap.from(chips.children, { y: 10, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: 'expo.out' });
}

function paintPager() {
  const pager = document.querySelector('[data-pager]');
  pager.innerHTML =
    `<button data-page="prev" aria-label="Previous page">${icons.arrowL}</button>` +
    Array.from({ length: PAGES }, (_, i) => `<button data-page="${i + 1}" class="${state.page === i + 1 ? 'is-on' : ''}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('') +
    `<button data-page="next" aria-label="Next page">${icons.arrowR}</button>`;
}

function labelFor(k) { return k === 'size' && state[k] !== 'All' ? state[k] + ' mm' : state[k]; }

export function render() {
  grid = document.querySelector('[data-grid="collection"]');
  document.querySelectorAll('[data-icon="chevron"]').forEach((s) => (s.outerHTML = icons.chevron));
  document.querySelectorAll('[data-dd]').forEach((dd) => {
    const key = dd.dataset.dd;
    dd.querySelector('.dd__list').innerHTML = OPTIONS[key].map((o) => `<button data-opt="${o}" class="${state[key] === o ? 'is-on' : ''}">${key === 'size' && o !== 'All' ? o + ' mm' : o}</button>`).join('');
  });
  paintGrid(false);
  paintPager();

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.dd__btn');
    const opt = e.target.closest('[data-opt]');
    document.querySelectorAll('[data-dd]').forEach((dd) => { if (!dd.contains(e.target) || opt) dd.classList.remove('is-open'); });
    if (btn) btn.parentElement.classList.toggle('is-open');
    if (opt) {
      const dd = opt.closest('[data-dd]');
      const key = dd.dataset.dd;
      state[key] = opt.dataset.opt;
      state.page = 1;
      dd.querySelectorAll('[data-opt]').forEach((o) => o.classList.toggle('is-on', o === opt));
      const b = dd.querySelector('.dd__btn b');
      gsap.timeline().to(b, { yPercent: -100, autoAlpha: 0, duration: 0.2 }).add(() => (b.textContent = labelFor(key))).fromTo(b, { yPercent: 100 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' });
      paintChips(); paintPager(); paintGrid(true);
    }
    const chip = e.target.closest('[data-chip]');
    if (chip || e.target.closest('[data-reset]')) {
      const keys = chip ? [chip.dataset.chip] : ['collection', 'size', 'movement', 'strap'];
      keys.forEach((k) => {
        state[k] = 'All';
        const dd = document.querySelector(`[data-dd="${k}"]`);
        dd.querySelector('.dd__btn b').textContent = 'All';
        dd.querySelectorAll('[data-opt]').forEach((o) => o.classList.toggle('is-on', o.dataset.opt === 'All'));
      });
      paintChips(); paintGrid(true);
    }
    const pg = e.target.closest('[data-page]');
    if (pg) {
      const v = pg.dataset.page;
      const next = v === 'prev' ? Math.max(1, state.page - 1) : v === 'next' ? Math.min(PAGES, state.page + 1) : Number(v);
      if (next === state.page) return;
      state.page = next;
      paintPager();
      const top = document.querySelector('[data-filters]');
      lenis ? lenis.scrollTo(top, { offset: -120, duration: 1.2 }) : top.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => paintGrid(true), 250);
    }
  });
}
