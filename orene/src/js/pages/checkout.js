import { cart, byId, money, STRAPS } from '../store.js';
import { icons } from '../icons.js';
import { gsap, go, onReady } from '../motion.js';

export function render() {
  if (!cart.items.length) { location.replace('cart.html'); return; }
  document.querySelector('[data-icon="check"]').innerHTML = icons.check;
  document.querySelector('[data-icon="card"]').outerHTML = icons.card;
  document.querySelector('[data-recap]').innerHTML = cart.items
    .map((it) => {
      const p = byId(it.id);
      const strap = (STRAPS.find((s) => s.key === it.strap) || STRAPS[0]).label;
      return `<div class="recap__item"><img src="${p.img}" alt=""><div>${p.name}<small>Qty ${it.qty} | ${strap.replace(' Strap', '')}</small></div><b>${money(p.price * it.qty)}</b></div>`;
    })
    .join('');
  const t = cart.totals();
  document.querySelector('[data-subtotal]').textContent = money(t.subtotal);
  document.querySelector('[data-tax]').textContent = money(t.tax);
  document.querySelector('[data-total]').textContent = money(t.total);
  if (cart.promo) { document.querySelector('[data-discount-row]').hidden = false; document.querySelector('[data-discount]').textContent = '-' + money(t.discount); }
}

const brandOf = (digits) => (/^4/.test(digits) ? 'visa' : /^(5[1-5]|2[2-7])/.test(digits) ? 'mc' : /^3[47]/.test(digits) ? 'amex' : null);

export function animate() {
  const form = document.querySelector('[data-checkout-form]');
  const card = form.card;
  const exp = form.exp;
  const brands = document.querySelector('[data-brands]');

  // Progress line toward "Confirmation" fills as the form is completed.
  const line = document.querySelector('[data-step-line]');
  const required = [...form.querySelectorAll('[required]')];
  const progress = () => line.style.setProperty('--p', required.filter((f) => f.value.trim()).length / required.length);
  onReady(progress);

  card.addEventListener('input', () => {
    const d = card.value.replace(/\D/g, '').slice(0, 16);
    card.value = d.replace(/(.{4})/g, '$1 ').trim();
    const b = brandOf(d);
    brands.classList.toggle('has-match', !!b);
    brands.querySelectorAll('[data-brand]').forEach((el) => el.classList.toggle('is-on', el.dataset.brand === b));
  });
  exp.addEventListener('input', () => {
    const d = exp.value.replace(/\D/g, '').slice(0, 4);
    exp.value = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
  });
  form.cvv.addEventListener('input', () => (form.cvv.value = form.cvv.value.replace(/\D/g, '')));
  form.zip.addEventListener('input', () => (form.zip.value = form.zip.value.replace(/[^\d-]/g, '')));
  form.addEventListener('input', (e) => { e.target.closest('.field')?.classList.remove('is-error'); progress(); });

  const rules = {
    card: (v) => v.replace(/\D/g, '').length >= 15 || 'Enter a full card number.',
    exp: (v) => { const m = v.match(/^(\d{2}) \/ (\d{2})$/); return (m && +m[1] >= 1 && +m[1] <= 12) || 'Use MM / YY.'; },
    cvv: (v) => /^\d{3,4}$/.test(v) || '3 or 4 digits.',
    zip: (v) => /^\d{4,10}(-\d{4})?$/.test(v) || 'Check the postal code.',
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    required.forEach((f) => {
      const v = f.value.trim();
      const res = !v ? 'Required.' : rules[f.name] ? rules[f.name](v) : true;
      const field = f.closest('.field');
      const bad = res !== true;
      field.classList.toggle('is-error', bad);
      field.querySelector('.field__err').textContent = bad ? res : '';
      if (bad) { first ||= f; gsap.fromTo(f, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }); }
    });
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

    const btn = form.querySelector('[data-place]');
    btn.classList.add('is-loading');
    const t = cart.totals();
    const digits = card.value.replace(/\D/g, '');
    const brand = { visa: 'Visa', mc: 'Mastercard', amex: 'Amex' }[brandOf(digits)] || 'Card';
    // Only what the confirmation screen shows is kept (last four digits, never the full number or CVV).
    sessionStorage.setItem('orene-order', JSON.stringify({
      number: String(Math.floor(100000 + Math.random() * 900000)),
      name: `${form.first.value.trim()} ${form.last.value.trim()}`,
      address: [form.address.value.trim(), form.address2.value.trim()].filter(Boolean).join(', '),
      city: `${form.city.value.trim()}, ${form.state.value.trim().toUpperCase()} ${form.zip.value.trim()}`,
      pay: `${brand} ending in ${digits.slice(-4)}`,
      total: t.total,
      date: Date.now(),
    }));
    line.style.setProperty('--p', 1);
    setTimeout(() => { cart.clear(); go('confirmation.html'); }, 1100);
  });
}
