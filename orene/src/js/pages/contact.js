import { gsap, reduced, ScrollTrigger } from '../motion.js';

export function animate() {
  const form = document.querySelector('[data-contact]');
  const done = document.querySelector('[data-contact-done]');
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach((f) => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.closest('.ufield').classList.toggle('is-error', bad);
      if (bad) { ok = false; gsap.fromTo(f, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }); }
    });
    if (!ok) return;
    btn.classList.add('is-loading');
    // Prototype: nothing is sent anywhere; we only simulate the round trip.
    setTimeout(() => {
      btn.classList.remove('is-loading');
      done.querySelector('[data-contact-name]').textContent = form.name.value.trim().split(' ')[0];
      const tl = gsap.timeline();
      tl.to(form.children, { y: -20, autoAlpha: 0, stagger: 0.05, duration: 0.5, ease: 'power3.in' })
        .add(() => { done.style.minHeight = form.offsetHeight + 'px'; form.style.display = 'none'; done.classList.add('is-on'); ScrollTrigger.refresh(); })
        .from(done.children, { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
      if (reduced) tl.progress(1);
    }, 900);
  });

  form.addEventListener('input', (e) => e.target.closest('.ufield')?.classList.remove('is-error'));

  done.querySelector('[data-contact-again]').addEventListener('click', () => {
    form.reset();
    done.classList.remove('is-on');
    done.style.minHeight = '';
    form.style.display = '';
    ScrollTrigger.refresh();
    gsap.fromTo(form.children, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.9, ease: 'expo.out' });
  });
}
