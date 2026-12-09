import { byId } from '../store.js';
import { cardHTML } from '../shell.js';
import { icons } from '../icons.js';
import { pdpHTML, initPdp } from './pdp.js';
import { bentoHTML } from './bento.js';
import { gsap, onReady, reduced, finePointer } from '../motion.js';

export function render() {
  const fill = (key, ids) => (document.querySelector(`[data-grid="${key}"]`).innerHTML = ids.map((id) => cardHTML(byId(id))).join(''));
  fill('latest', ['aurelia-mesh', 'elan-rose', 'noir-edge', 'noir-edge-mini', 'aurelia-pearl', 'classique-rose']);
  fill('best', ['noir-edge', 'aurelia-pearl', 'aurelia-mesh']);
  document.querySelector('[data-pdp-slot]').outerHTML = pdpHTML(byId('aurelia-mesh'));
  document.querySelector('[data-bento]').innerHTML = bentoHTML();
  document.querySelector('.look__bag').innerHTML = icons.bag;
}

export function animate() {
  initPdp(document.querySelector('[data-pdp-root]'));
  if (reduced) return;

  const hero = document.querySelector('.hero');
  const img = hero.querySelector('[data-hero-img]');
  const rays = hero.querySelector('[data-hero-rays]');
  const content = hero.querySelector('[data-hero-content]');

  // Intro: the hands settle from a slow zoom, then the light rays bloom in
  // from the top right and keep breathing, like light through a window.
  gsap.set(img, { scale: 1.12, autoAlpha: 0 });
  gsap.set(rays, { autoAlpha: 0 });
  gsap.set(hero.querySelectorAll('[data-hero-btn]'), { autoAlpha: 0, y: 20 });
  onReady(() => {
    gsap.to(img, { scale: 1, autoAlpha: 1, duration: 2.6, ease: 'expo.out' });
    gsap.to(rays, { autoAlpha: 1, duration: 3.2, delay: 0.5, ease: 'power2.out', onComplete: () => {
      gsap.to(rays, { opacity: 0.6, duration: 4.5, ease: 'sine.inOut', repeat: -1, yoyo: true });
    } });
    gsap.to(hero.querySelectorAll('[data-hero-btn]'), { autoAlpha: 1, y: 0, duration: 1.2, delay: 0.9, ease: 'expo.out' });
  });

  // Scroll: titles drift apart, the hands sink, the light lifts away.
  const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  tl.to(hero.querySelector('.hero__left'), { xPercent: -30, ease: 'none' }, 0)
    .to(hero.querySelector('.hero__right'), { xPercent: 30, ease: 'none' }, 0)
    .to(content, { yPercent: 18, autoAlpha: 0.1, ease: 'none' }, 0)
    .to(hero.querySelector('.hero__media'), { yPercent: 14, ease: 'none' }, 0)
    .to(rays, { scale: 1.2, ease: 'none' }, 0);

  // Mouse parallax: hands and light move in opposite directions for depth.
  if (finePointer) {
    const mx = gsap.quickTo(img, 'x', { duration: 1.4, ease: 'power3' });
    const my = gsap.quickTo(img, 'y', { duration: 1.4, ease: 'power3' });
    const rx = gsap.quickTo(rays, 'x', { duration: 2, ease: 'power3' });
    const ry = gsap.quickTo(rays, 'y', { duration: 2, ease: 'power3' });
    hero.addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      mx(nx * -36); my(ny * -24); rx(nx * 14); ry(ny * 10);
    });
  }

  // "Born from timeless design": images drift with the pointer at different depths.
  const born = document.querySelector('[data-born]');
  if (finePointer && born) {
    const movers = [...born.querySelectorAll('[data-mouse]')].map((el) => {
      const inner = el.firstElementChild;
      return { k: parseFloat(el.dataset.mouse), x: gsap.quickTo(inner, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(inner, 'y', { duration: 1.2, ease: 'power3' }) };
    });
    born.addEventListener('pointermove', (e) => {
      const r = born.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      movers.forEach((m) => { m.x(nx * m.k * 2); m.y(ny * m.k * 2); });
    });
  }

  // Shop-the-look card slides in from the right as the image reveals.
  gsap.from('[data-look-card]', { xPercent: 30, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.look', start: 'top 65%' } });
}
