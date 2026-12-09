import { icons } from '../icons.js';

export const bentoHTML = () => `
  <div class="bento__col">
    <div class="bento__note" data-reveal>
      <h3>${icons.diamond} Considered craftsmanship</h3>
      <p>Every detail is refined with precision, from the case finish to the smallest dial element.</p>
    </div>
    <div class="bento__img" data-clip><img src="/assets/model-bracelet.webp" alt="Woman in black resting her wrist on her shoulder, wearing a chain-link watch" data-parallax="6" loading="lazy"></div>
  </div>
  <div class="bento__col">
    <div class="bento__img" data-clip data-delay="0.12"><img src="/assets/model-gold.webp" alt="Woman touching her chin, a gold watch on her wrist" data-parallax="8" loading="lazy"></div>
  </div>
  <div class="bento__col">
    <div class="bento__img" data-clip data-delay="0.24"><img src="/assets/model-white.webp" alt="Woman in a white sleeveless blazer wearing a two-tone watch" data-parallax="6" loading="lazy" style="object-position:50% 30%"></div>
    <div class="bento__note" data-reveal>
      <h3>${icons.starSolid} Precision you can trust</h3>
      <p>Reliable movements chosen for accuracy and effortless everyday performance.</p>
    </div>
  </div>`;
