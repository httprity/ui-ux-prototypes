import { STRAPS, money, cart } from '../store.js';
import { icons } from '../icons.js';
import { gsap, flyToBag, finePointer, reduced } from '../motion.js';
import { addedToast } from '../shell.js';

const DESC = 'A statement of precision and modern elegance. Designed with a high-durability surgical-grade stainless steel mesh, a deep minimalist face, and our signature automatic caliber movement designed to capture every moment.';

export function pdpHTML(p, { tag = 'h2', gallery = [] } = {}) {
  const thumbs = [p.img, ...gallery];
  return `
  <section class="pdp" data-pdp-root data-id="${p.id}">
    <div class="wrap pdp__grid">
      <div class="pdp__media" data-reveal>
        <div class="pdp__stage" data-stage data-cursor="hover">
          <img src="${p.img}" alt="${p.name} watch" data-stage-img>
          <span class="card__badge">-20% off</span>
          <span class="pdp__lens" data-lens></span>
        </div>
        ${thumbs.length > 1 ? `<div class="pdp__thumbs">${thumbs.map((src, i) => `<button class="${i === 0 ? 'is-on' : ''}" data-thumb="${src}" aria-label="Image ${i + 1}"><img src="${src}" alt="" style="${i ? 'object-fit:cover' : ''}"></button>`).join('')}</div>` : ''}
      </div>
      <div class="pdp__info">
        <div class="pdp__row" data-reveal="20"><span class="pdp__stock">${p.stock} left in stock</span><span class="pdp__sku">SKU: ${p.sku}</span></div>
        <${tag} data-split="chars">${p.name}</${tag}>
        <div class="pdp__price" data-reveal="20"><span>${money(p.price)}</span>${p.was ? `<s>${money(p.was)}</s>` : ''}</div>
        <p class="pdp__desc" data-reveal="20">${DESC}</p>
        <div data-reveal="20">
          <p class="pdp__label">Strap selection</p>
          <div class="swatches" role="radiogroup" aria-label="Strap">
            ${STRAPS.map((s, i) => `<button class="swatch ${i === 0 ? 'is-on' : ''}" style="--c:${s.color}" data-strap="${s.key}" data-label="${s.label}" role="radio" aria-checked="${i === 0}" aria-label="${s.label}"></button>`).join('')}
            <span class="swatches__name"><span data-strap-name>${STRAPS[0].label}</span></span>
          </div>
        </div>
        <div class="buy" data-reveal="20">
          <div class="qty" data-qty>
            <button type="button" data-step="-1" aria-label="Decrease quantity">${icons.minus}</button>
            <output data-qty-val>1</output>
            <button type="button" data-step="1" aria-label="Increase quantity">${icons.plus}</button>
          </div>
          <button class="btn btn--solid" data-pdp-add data-magnetic="0.12"><span class="btn__label">Add to cart</span></button>
        </div>
        <p class="pdp__note" data-reveal="20">Complimentary express shipping and 2-year warranty included.</p>
      </div>
    </div>
  </section>`;
}

export function initPdp(root) {
  if (!root) return;
  const id = root.dataset.id;
  const img = root.querySelector('[data-stage-img]');
  const stage = root.querySelector('[data-stage]');
  const lens = root.querySelector('[data-lens]');
  let qty = 1;
  let strap = STRAPS[0].key;

  // Strap selection — label rolls to the new name.
  const nameEl = root.querySelector('[data-strap-name]');
  root.querySelectorAll('[data-strap]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.strap === strap) return;
      strap = b.dataset.strap;
      root.querySelectorAll('[data-strap]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
      gsap.timeline()
        .to(nameEl, { yPercent: -110, duration: 0.35, ease: 'power3.in' })
        .add(() => (nameEl.textContent = b.dataset.label))
        .fromTo(nameEl, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' });
      gsap.fromTo(img, { rotate: -8, scale: 0.94 }, { rotate: 0, scale: 1, duration: 1.2, ease: 'elastic.out(1, 0.5)' });
    })
  );

  // Quantity stepper with rolling number.
  const out = root.querySelector('[data-qty-val]');
  root.querySelectorAll('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = Math.max(1, Math.min(9, qty + Number(b.dataset.step)));
      if (next === qty) { gsap.fromTo(out, { x: -4 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' }); return; }
      const dir = next > qty ? 1 : -1;
      qty = next;
      gsap.timeline().to(out, { yPercent: -60 * dir, opacity: 0, duration: 0.15 }).add(() => (out.textContent = qty)).fromTo(out, { yPercent: 60 * dir }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'expo.out' });
    })
  );

  // Add to cart → fly to bag.
  const addBtn = root.querySelector('[data-pdp-add]');
  addBtn.addEventListener('click', () => {
    addBtn.classList.add('is-loading');
    flyToBag(img, () => {
      cart.add(id, qty, strap);
      addedToast(id);
      addBtn.classList.remove('is-loading');
      addBtn.querySelector('.btn__label').textContent = 'Added ✓';
      setTimeout(() => (addBtn.querySelector('.btn__label').textContent = 'Add to cart'), 1800);
    });
  });

  // Thumbnails crossfade.
  root.querySelectorAll('[data-thumb]').forEach((t) =>
    t.addEventListener('click', () => {
      root.querySelectorAll('[data-thumb]').forEach((x) => x.classList.toggle('is-on', x === t));
      const src = t.dataset.thumb;
      const cover = t !== root.querySelector('[data-thumb]');
      gsap.to(img, { autoAlpha: 0, scale: 0.96, duration: 0.3, onComplete: () => {
        img.src = src;
        Object.assign(img.style, cover ? { width: '100%', height: '100%', objectFit: 'cover' } : { width: '', height: '', objectFit: '' });
        gsap.to(img, { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'expo.out' });
      } });
    })
  );

  // Magnifier lens + subtle 3D tilt.
  if (finePointer && !reduced) {
    const tiltX = gsap.quickTo(img, 'rotationY', { duration: 0.8, ease: 'power3' });
    const tiltY = gsap.quickTo(img, 'rotationX', { duration: 0.8, ease: 'power3' });
    gsap.set(stage, { perspective: 900 });
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      tiltX(((x / r.width) - 0.5) * 10);
      tiltY(-((y / r.height) - 0.5) * 10);
      const ir = img.getBoundingClientRect();
      const zoom = 2.4;
      lens.style.left = x + 'px';
      lens.style.top = y + 'px';
      lens.style.backgroundImage = `url(${img.src})`;
      lens.style.backgroundSize = `${ir.width * zoom}px ${ir.height * zoom}px`;
      lens.style.backgroundPosition = `${-(e.clientX - ir.left) * zoom + 90}px ${-(e.clientY - ir.top) * zoom + 90}px`;
    });
    stage.addEventListener('pointerleave', () => { tiltX(0); tiltY(0); });
  } else if (lens) lens.remove();
}
