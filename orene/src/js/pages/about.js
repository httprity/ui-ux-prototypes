import { icons } from '../icons.js';
import { bentoHTML } from './bento.js';
import { gsap, reduced } from '../motion.js';

export function render() {
  document.querySelector('[data-icon="down"]').outerHTML = icons.arrowDown;
  document.querySelector('[data-bento]').innerHTML = bentoHTML();
}

export function animate() {
  if (reduced) return;
  // The quote section's heading tightens its tracking as it scrolls through.
  gsap.fromTo('.quote h2', { letterSpacing: '0.04em' }, { letterSpacing: '-0.02em', ease: 'none', scrollTrigger: { trigger: '.quote', start: 'top bottom', end: 'center center', scrub: true } });
  // Standard numbers count up feel: slide in from the left.
  gsap.from('.std-grid .num', { xPercent: -60, autoAlpha: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.std-grid', start: 'top 85%' } });
}
