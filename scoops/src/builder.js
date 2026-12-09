/* "Customise your scoop": stack up to four scoops on a cone or cup, add toppings, send it to the cart */
/* helpers are handed in by shell.js (importing shell.js here would load it twice under the dev server) */
let $, $$, gsap, motion, flyToCart, sprinkles, lenis;

const FLAVOURS = [
  { name: 'Strawberry', c: '#f49ab0', d: '#e0768f' },
  { name: 'Chocolate', c: '#7b4a33', d: '#5c3523' },
  { name: 'Vanilla', c: '#fbecc8', d: '#ecd5a1' },
  { name: 'Mint chip', c: '#a8e6cf', d: '#7fcdb0' },
  { name: 'Blueberry', c: '#a99be0', d: '#8a7cc4' },
  { name: 'Mango', c: '#ffc857', d: '#f0a830' },
];
const TOPPINGS = [['sprinkles', 'Sprinkles'], ['drizzle', 'Choco drizzle'], ['cherry', 'Cherry on top']];
const PRICE = { cone: 3, cup: 3.5, scoop: 2.5, topping: 0.75 };
const MAX = 4;
const state = { base: 'cone', scoops: [], tops: new Set() };

let root = null, lastFocus = null;

function scoopPath() {
  /* a round scoop with a drippy, uneven bottom edge (centred on 0,0, radius ~72) */
  return 'M-74 6C-80-46-40-78 0-78S80-46 74 6C70 18 62 16 58 26 54 38 46 40 42 28 38 18 26 22 20 30 14 40 4 52-2 38-6 28-18 20-28 28-36 34-38 46-46 40-54 34-50 20-58 18-66 16-70 18-74 6Z';
}
const coneSVG = `<g class="b-cone"><path d="M78 332h144L156 512a7 7 0 0 1-12 0z" fill="#e3a65a"/><path d="M78 332h144L156 512a7 7 0 0 1-12 0z" fill="url(#waffle)"/><rect x="70" y="318" width="160" height="26" rx="13" fill="#d18f45"/></g>`;
const cupSVG = `<g class="b-cup"><path d="M62 350h176l-22 150a12 12 0 0 1-12 10H96a12 12 0 0 1-12-10z" fill="#f7b6c4"/><g fill="#fff" opacity=".9"><circle cx="98" cy="384" r="10"/><circle cx="150" cy="380" r="10"/><circle cx="202" cy="384" r="10"/><circle cx="122" cy="428" r="10"/><circle cx="178" cy="428" r="10"/><circle cx="104" cy="470" r="9"/><circle cx="150" cy="474" r="9"/><circle cx="196" cy="470" r="9"/></g><rect x="54" y="336" width="192" height="24" rx="12" fill="#ef9fb1"/></g>`;

function scoopY(i) { return (state.base === 'cone' ? 300 : 312) - i * 74; }

function render(newIdx = -1) {
  const svg = $('.b-svg', root);
  const scoops = state.scoops.map((f, i) => `<g class="b-scoop" data-i="${i}" transform="translate(150 ${scoopY(i)})"><g class="b-s"><path d="${scoopPath()}" fill="${f.c}"/><path d="M-50-40C-36-62-10-68 8-66" stroke="#fff" stroke-opacity=".55" stroke-width="9" stroke-linecap="round" fill="none"/><path d="${scoopPath()}" fill="none" stroke="${f.d}" stroke-width="3"/></g></g>`).join('');
  const topY = state.scoops.length ? scoopY(state.scoops.length - 1) : (state.base === 'cone' ? 320 : 336);
  let tops = '';
  if (state.tops.has('drizzle') && state.scoops.length) tops += `<path class="b-top" d="M${80} ${topY - 30}c14 22 22-10 34 14s18 30 30 6 16-28 28-4 18 24 30 0 12-14 20-6" fill="none" stroke="#4a2414" stroke-width="9" stroke-linecap="round"/>`;
  if (state.tops.has('sprinkles') && state.scoops.length) {
    const cols = ['#ff5d8f', '#ffd60a', '#4cc9f0', '#80ed99', '#fff', '#ff9f1c'];
    for (let i = 0; i < 22; i++) {
      const a = (i * 137.5) % 360, r = 18 + (i * 29) % 52;
      const x = 150 + Math.cos((a * Math.PI) / 180) * r, y = topY - 34 + Math.sin((a * Math.PI) / 180) * r * 0.55;
      tops += `<rect class="b-top" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="4" height="12" rx="2" fill="${cols[i % cols.length]}" transform="rotate(${(i * 53) % 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
  }
  if (state.tops.has('cherry') && state.scoops.length) tops += `<g class="b-top b-cherry" transform="translate(150 ${topY - 84})"><path d="M2-18C6-34 18-44 30-46" stroke="#3a7d2c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="0" cy="0" r="20" fill="#d1001f"/><circle cx="-7" cy="-7" r="6" fill="#fff" opacity=".6"/></g>`;
  svg.innerHTML = `<defs><pattern id="waffle" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h22M0 0v22" stroke="#b8752f" stroke-width="3"/></pattern></defs>${state.base === 'cone' ? coneSVG : cupSVG}${scoops}${tops}`;
  if (motion && newIdx >= 0) {
    const g = $(`.b-scoop[data-i="${newIdx}"] .b-s`, svg);
    gsap.fromTo(g, { y: -420, scaleX: 0.9, scaleY: 1.15 }, { y: 0, duration: 0.55, ease: 'power2.in', onComplete: () => {
      gsap.fromTo(g, { scaleX: 1.25, scaleY: 0.72 }, { scaleX: 1, scaleY: 1, duration: 0.9, ease: 'elastic.out(1.2, 0.35)', transformOrigin: '50% 100%' });
      gsap.fromTo($$('.b-scoop .b-s', svg).slice(0, newIdx), { y: 0 }, { y: 6, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.out' });
    } });
  }
  /* panel state */
  const n = state.scoops.length;
  $$('[data-base]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.base === state.base));
  $$('[data-top]', root).forEach((b) => { b.setAttribute('aria-pressed', state.tops.has(b.dataset.top)); b.disabled = !n; });
  const price = PRICE[state.base] + n * PRICE.scoop + state.tops.size * (n ? PRICE.topping : 0);
  $('.builder__price', root).innerHTML = `$${price.toFixed(2)}<small>${n ? `${n} scoop${n > 1 ? 's' : ''}${n === MAX ? ' (that’s the max!)' : ''}` : 'Pick a flavour to start'}</small>`;
  $('[data-add]', root).disabled = !n;
  $('.builder__hint', root).textContent = n ? state.scoops.map((f) => f.name).join(' + ') : 'Tap flavours to stack them up. Tap a scoop to knock it off.';
  return price;
}

function build() {
  root = document.createElement('div');
  root.className = 'builder';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'b-title');
  root.innerHTML = `
  <div class="builder__veil" data-close></div>
  <div class="builder__box">
    <button class="builder__close" type="button" aria-label="Close" data-close><svg viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17"/></svg></button>
    <div class="builder__stage"><div class="builder__treat"><svg class="b-svg" viewBox="0 0 300 520" role="img" aria-label="Your ice cream"></svg></div></div>
    <div class="builder__panel">
      <h2 class="builder__title display" id="b-title">Build your<br>dream scoop!</h2>
      <div><p class="builder__step">1. Cone or cup?</p><div class="chips"><button class="chip chip--plain" type="button" data-base="cone">Waffle cone</button><button class="chip chip--plain" type="button" data-base="cup">Polka cup</button></div></div>
      <div><p class="builder__step">2. Stack your flavours</p><div class="chips">${FLAVOURS.map((f, i) => `<button class="chip" type="button" data-flavour="${i}" style="--c:${f.c}"><i></i>${f.name}</button>`).join('')}</div></div>
      <div><p class="builder__step">3. Toppings</p><div class="chips">${TOPPINGS.map(([k, t]) => `<button class="chip chip--plain" type="button" data-top="${k}">${t}</button>`).join('')}</div></div>
      <p class="builder__hint"></p>
      <div class="builder__foot">
        <p class="builder__price display"></p>
        <div class="builder__actions"><button class="builder__reset" type="button" data-reset>Start over</button><button class="pill pill--red" type="button" data-add><span>Add to cart</span></button></div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(root);

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-close], .b-scoop');
    if (!t) return;
    if (t.matches('[data-close]')) return close();
    if (t.dataset.base) { state.base = t.dataset.base; render(); if (motion) gsap.from($('.b-svg > g', root), { scaleY: 0.6, transformOrigin: '50% 100%', duration: 0.7, ease: 'elastic.out(1, 0.4)' }); return; }
    if (t.dataset.flavour !== undefined) {
      if (state.scoops.length >= MAX) {
        if (motion) gsap.fromTo($('.builder__treat', root), { x: -10 }, { x: 0, duration: 0.5, ease: 'elastic.out(2, 0.2)' });
        return;
      }
      state.scoops.push(FLAVOURS[t.dataset.flavour]);
      render(state.scoops.length - 1);
      return;
    }
    if (t.dataset.top) { state.tops.has(t.dataset.top) ? state.tops.delete(t.dataset.top) : state.tops.add(t.dataset.top); render(); if (motion) gsap.from($$('.b-top', root), { scale: 0, transformOrigin: '50% 50%', duration: 0.6, stagger: 0.01, ease: 'back.out(3)' }); return; }
    if (t.classList.contains('b-scoop')) {
      /* knock the top scoops off from the one you tapped */
      const i = +t.dataset.i;
      const fall = $$('.b-scoop', root).slice(i);
      const finish = () => { state.scoops.splice(i); render(); };
      if (!motion) return finish();
      gsap.to(fall, { y: 600, rotation: () => gsap.utils.random(-90, 90), x: () => gsap.utils.random(-120, 120), duration: 0.7, ease: 'power2.in', onComplete: finish });
      return;
    }
    if (t.matches('[data-reset]')) { state.scoops = []; state.tops.clear(); render(); return; }
    if (t.matches('[data-add]')) {
      const price = render();
      const names = state.scoops.map((f) => f.name).join(', ');
      const svg = $('.b-svg', root);
      const r = svg.getBoundingClientRect();
      sprinkles(r.left + r.width / 2, r.top + r.height * 0.35, 36, 1.6);
      const item = { id: `custom-${Date.now()}`, name: `Custom ${state.base}`, detail: names, price: +price.toFixed(2), size: 'Custom', qty: 1 };
      close();
      flyToCart(svg, item, r);
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = $$('button:not(:disabled)', root);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
}

export function openBuilder(deps) {
  ({ $, $$, gsap, motion, flyToCart, sprinkles, lenis } = deps);
  if (!root) build();
  lastFocus = document.activeElement;
  root.hidden = false;
  render();
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
  if (motion) {
    gsap.fromTo($('.builder__veil', root), { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo($('.builder__box', root), { y: 80, scale: 0.85, rotation: -4, opacity: 0 }, { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.9, ease: 'elastic.out(1, 0.7)' });
  }
  setTimeout(() => $('[data-flavour="0"]', root).focus(), 50);
}

function close() {
  const end = () => { root.hidden = true; lenis?.start(); document.documentElement.style.overflow = ''; lastFocus?.focus?.(); };
  if (!motion) return end();
  gsap.to($('.builder__box', root), { y: 60, scale: 0.9, opacity: 0, duration: 0.25, ease: 'power2.in' });
  gsap.to($('.builder__veil', root), { opacity: 0, duration: 0.3, onComplete: end });
}
