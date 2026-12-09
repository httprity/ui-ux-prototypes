import { money } from '../store.js';
import { gsap, onReady, reduced } from '../motion.js';

export function render() {
  let o = null;
  try { o = JSON.parse(sessionStorage.getItem('orene-order')); } catch {}
  if (!o) return; // Direct visit: keep the Figma sample values.
  const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const day = 864e5;
  const set = (k, v) => document.querySelectorAll(`[data-o="${k}"]`).forEach((el) => (el.textContent = v));
  set('number', o.number);
  set('name', o.name);
  set('address', o.address);
  set('city', o.city);
  set('pay', o.pay);
  set('total', money(o.total));
  set('delivery', `${fmt(o.date + 3 * day)} - ${fmt(o.date + 5 * day)}`);
}

export function animate() {
  if (reduced) return;
  const circle = document.querySelector('[data-check-circle]');
  const path = document.querySelector('[data-check-path]');
  const c = circle.getTotalLength();
  const p = path.getTotalLength();
  gsap.set(circle, { strokeDasharray: c, strokeDashoffset: c, fillOpacity: 0 });
  gsap.set(path, { strokeDasharray: p, strokeDashoffset: p });
  onReady(() => {
    gsap.timeline({ delay: 0.15 })
      .to(circle, { strokeDashoffset: 0, duration: 1.1, ease: 'expo.inOut' })
      .to(circle, { fillOpacity: 1, duration: 0.6 }, '-=0.3')
      .to(path, { strokeDashoffset: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
      .fromTo('.done__check', { scale: 0.8 }, { scale: 1, duration: 1, ease: 'elastic.out(1, 0.45)' }, '-=0.5');
  });
}
