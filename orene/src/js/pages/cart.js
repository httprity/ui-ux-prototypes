import { cart, byId, money, STRAPS } from '../store.js';
import { icons } from '../icons.js';
import { gsap, ScrollTrigger } from '../motion.js';

const strapLabel = (k) => (STRAPS.find((s) => s.key === k) || STRAPS[0]).label;

const lineHTML = (item, i) => {
  const p = byId(item.id);
  return `
  <div class="line" data-line="${i}">
    <a class="line__img" href="product.html?id=${p.id}" data-cursor="view"><img src="${p.img}" alt="${p.name}"></a>
    <div>
      <h3>${p.name}</h3>
      <p class="line__meta">Strap: ${strapLabel(item.strap)} | Case: ${p.size} mm</p>
      <button class="line__rm" data-rm="${i}">${icons.trash} Remove</button>
    </div>
    <div class="qty"><button data-q="-1" data-i="${i}" aria-label="Decrease">${icons.minus}</button><output>${item.qty}</output><button data-q="1" data-i="${i}" aria-label="Increase">${icons.plus}</button></div>
    <span class="line__price">${money(p.price)}</span>
    <span class="line__total" data-line-total>${money(p.price * item.qty)}</span>
  </div>`;
};

// Animate a money value from its current number to a new one.
function tweenMoney(el, to) {
  const from = parseFloat((el.textContent || '0').replace(/[^0-9.-]/g, '')) || 0;
  const o = { v: from };
  gsap.to(o, { v: to, duration: 0.8, ease: 'power3.out', onUpdate: () => (el.textContent = (to < 0 ? '-' : '') + money(Math.abs(o.v))) });
}

function paintTotals() {
  const t = cart.totals();
  tweenMoney(document.querySelector('[data-subtotal]'), t.subtotal);
  tweenMoney(document.querySelector('[data-tax]'), t.tax);
  tweenMoney(document.querySelector('[data-total]'), t.total);
  const dRow = document.querySelector('[data-discount-row]');
  dRow.hidden = !cart.promo;
  if (cart.promo) { document.querySelector('[data-promo-code]').textContent = cart.promo; tweenMoney(document.querySelector('[data-discount]'), -t.discount); }
  const bc = document.querySelector('[data-bag-count]');
  const n = String(cart.count());
  if (bc.textContent !== n) {
    if (!bc.dataset.ready) bc.textContent = n;
    else gsap.timeline().to(bc.parentElement, { yPercent: -100, duration: 0.2, ease: 'power2.in' }).add(() => (bc.textContent = n)).fromTo(bc.parentElement, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' });
  }
  bc.dataset.ready = '1';
  const checkout = document.querySelector('[data-checkout]');
  checkout.toggleAttribute('aria-disabled', !cart.items.length);
  checkout.style.pointerEvents = cart.items.length ? '' : 'none';
  checkout.style.opacity = cart.items.length ? '' : '0.4';
}

function paintList() {
  const list = document.querySelector('[data-cart-list]');
  list.innerHTML = cart.items.length
    ? cart.items.map(lineHTML).join('')
    : `<div class="cart-empty"><h2>Your bag is empty</h2><p>Every moment deserves a timepiece. Start with the collection.</p><a class="btn" href="collection.html"><span class="btn__label">Explore the collection</span></a></div>`;
}

export function render() {
  document.querySelector('[data-icon="chev"]').outerHTML = icons.chevronR;
  paintList();
  paintTotals();
}

export function animate() {
  const list = document.querySelector('[data-cart-list]');
  gsap.from(list.children, { y: 40, autoAlpha: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', delay: 0.4 });
  gsap.from('.bag-count__in', { yPercent: 110, duration: 1.1, ease: 'expo.out', delay: 0.55 });

  list.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    const rm = e.target.closest('[data-rm]');
    if (q) {
      const i = Number(q.dataset.i);
      const item = cart.items[i];
      const next = Math.max(1, Math.min(9, item.qty + Number(q.dataset.q)));
      if (next === item.qty) return;
      cart.setQty(i, next);
      const line = q.closest('.line');
      const out = line.querySelector('output');
      gsap.timeline().to(out, { yPercent: -50 * Math.sign(q.dataset.q), autoAlpha: 0, duration: 0.15 }).add(() => (out.textContent = next)).fromTo(out, { yPercent: 50 * Math.sign(q.dataset.q) }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'expo.out' });
      tweenMoney(line.querySelector('[data-line-total]'), byId(item.id).price * next);
      paintTotals();
    }
    if (rm) {
      const line = rm.closest('.line');
      gsap.timeline({ onComplete: () => { cart.remove(Number(rm.dataset.rm)); paintList(); paintTotals(); gsap.from(list.children, { autoAlpha: 0, duration: 0.5 }); ScrollTrigger.refresh(); } })
        .to(line, { xPercent: -8, autoAlpha: 0, duration: 0.5, ease: 'power3.in' })
        .to(line, { height: 0, paddingTop: 0, paddingBottom: 0, borderWidth: 0, duration: 0.6, ease: 'expo.inOut' });
    }
  });

  const form = document.querySelector('[data-promo]');
  const msg = document.querySelector('[data-promo-msg]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (cart.applyPromo(input.value)) {
      msg.className = 'promo__msg ok';
      msg.textContent = `${input.value.trim().toUpperCase()} applied — enjoy your saving.`;
      input.value = '';
      paintTotals();
      gsap.fromTo('[data-discount-row]', { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' });
    } else {
      msg.className = 'promo__msg bad';
      msg.textContent = 'That code isn’t valid. Try ORENE10.';
      gsap.fromTo(input, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
    }
  });
}
