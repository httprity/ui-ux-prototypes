import { icons } from './icons.js';
import { cart, money, byId } from './store.js';

const page = document.body.dataset.page;

const logo = `<a class="logo" href="index.html" aria-label="ORÉNE home" data-cursor="hover"><span class="logo__word">${[...'ORÉNE'].map((c) => `<span>${c}</span>`).join('')}</span></a>`;

export function headerHTML() {
  const linksVariant = document.body.dataset.header === 'links';
  const left = linksVariant
    ? `<nav class="nav__links" aria-label="Primary">
        <a href="collection.html" class="u-link ${page === 'collection' ? 'is-active' : ''}">Shop</a>
        <a href="about.html" class="u-link ${page === 'about' ? 'is-active' : ''}">About</a>
        <a href="contact.html" class="u-link ${page === 'contact' ? 'is-active' : ''}">Contact</a>
      </nav>`
    : `<button class="nav__icon nav__burger" data-menu-open aria-label="Open menu" data-cursor="hover">${icons.menu}</button>`;
  return `
  <header class="nav ${linksVariant ? 'nav--links' : ''}" data-nav>
    <div class="nav__inner">
      <div class="nav__left">${left}</div>
      ${logo}
      <div class="nav__right">
        <button class="nav__icon" data-search-open aria-label="Search" data-cursor="hover">${icons.search}</button>
        <a class="nav__icon" href="contact.html" aria-label="Account" data-cursor="hover">${icons.user}</a>
        <a class="nav__icon nav__bag" href="cart.html" aria-label="Shopping bag" data-cursor="hover">${icons.bag}<span class="nav__count" data-cart-count>0</span></a>
      </div>
    </div>
  </header>`;
}

export function menuHTML() {
  const items = [
    ['Home', 'index.html', 'index', '/assets/hero-hands.webp'],
    ['About', 'about.html', 'about', '/assets/about-man.webp'],
    ['Shop now', 'collection.html', 'collection', '/assets/model-gold.webp'],
    ['Contact', 'contact.html', 'contact', '/assets/model-white.webp'],
  ];
  return `
  <div class="menu" data-menu aria-hidden="true">
    <div class="menu__bg"></div>
    <div class="menu__top">
      <span class="nav__icon">${icons.menu}</span>
      ${logo}
      <button class="menu__close" data-menu-close data-cursor="hover">Close ${icons.close}</button>
    </div>
    <div class="menu__body">
      <nav class="menu__list" aria-label="Main menu">
        ${items
          .map(
            ([label, href, key, img], i) => `
          <a class="menu__item ${page === key ? 'is-current' : ''}" href="${href}" data-menu-img="${img}" style="--i:${i}">
            <span class="menu__dot"></span>
            <span class="menu__label"><span>${label}</span></span>
            <span class="menu__num">0${i + 1}</span>
          </a>`
          )
          .join('')}
      </nav>
      <div class="menu__preview"><div class="menu__preview-inner">${items.map(([, , , img]) => `<img src="${img}" alt="" loading="lazy">`).join('')}</div></div>
    </div>
    <div class="menu__foot">
      <div class="menu__addr"><p>23 Rue du Faubourg, Paris 75008</p><p class="muted">© 2026 ORÉNE Paris. All rights reserved.</p></div>
      <div class="menu__social"><a class="u-link" href="#">Instagram</a><a class="u-link" href="#">Pinterest</a><a class="u-link" href="#">Terms &amp; Privacy</a></div>
    </div>
  </div>`;
}

export function footerHTML() {
  return `
  <footer class="footer" data-nav-theme="dark">
    <div class="footer__bar">
      <p>© 2026 ORÉNE. All rights reserved.</p>
      <p class="footer__legal"><a class="u-link" href="#">Privacy Policy</a> · <a class="u-link" href="#">Terms &amp; Conditions</a> · <a class="u-link" href="#">Accessibility</a> · <a class="u-link" href="#">Cookies</a></p>
      <p><a class="u-link" href="#">Instagram</a> · <a class="u-link" href="#">Pinterest</a> · <a class="u-link" href="#">Facebook</a></p>
    </div>
    <div class="footer__main">
      <div class="footer__news">
        <h3 class="footer__title" data-split="chars">A moment with ORÉNE</h3>
        <p data-reveal>Private access to new collections, stories, and releases.</p>
        <form class="footer__form" data-newsletter novalidate data-reveal>
          <label class="sr-only" for="nl-email">Email address</label>
          <input id="nl-email" type="email" placeholder="Email address" autocomplete="email" required>
          <button class="btn btn--pill" type="submit" data-magnetic><span class="btn__label">Join</span></button>
          <p class="footer__msg" aria-live="polite"></p>
        </form>
      </div>
      <div class="footer__shop">
        <h4 data-split="chars">Shop</h4>
        <ul data-stagger>
          <li><a class="u-link" href="collection.html">New Arrivals</a></li>
          <li><a class="u-link" href="collection.html">All Watches</a></li>
          <li><a class="u-link" href="collection.html">Women’s Watches</a></li>
          <li><a class="u-link" href="collection.html">Men’s Watches</a></li>
          <li><a class="u-link" href="collection.html">Best Sellers</a></li>
          <li><a class="u-link" href="collection.html">Collections</a></li>
        </ul>
      </div>
      <p class="footer__claim" data-split="lines">Time,<br>beautifully<br>kept.</p>
    </div>
    <div class="footer__mark" aria-hidden="true" data-footer-mark>${[...'ORÉNE'].map((c) => `<span>${c}</span>`).join('')}</div>
  </footer>`;
}

export function cardHTML(p, { badge = false } = {}) {
  return `
  <article class="card" data-card data-id="${p.id}">
    <a class="card__media" href="product.html?id=${p.id}" data-cursor="view" aria-label="${p.name}">
      <div class="card__frame"><img src="${p.img}" alt="${p.name} watch" loading="lazy" decoding="async"></div>
      ${badge && p.was ? `<span class="card__badge">-20% off</span>` : ''}
    </a>
    <div class="card__actions">
      <a class="card__quick" href="product.html?id=${p.id}" aria-label="View ${p.name}">${icons.eye}</a>
      <button class="card__add" data-add="${p.id}"><span>Add to cart</span></button>
    </div>
    <div class="card__meta"><h3>${p.name}</h3><span>${money(p.price)}</span></div>
  </article>`;
}

function searchHTML() {
  return `
  <div class="search" data-search aria-hidden="true">
    <div class="search__panel">
      <div class="search__row">
        ${icons.search}
        <input type="search" placeholder="Search timepieces" data-search-input aria-label="Search timepieces">
        <button class="menu__close" data-search-close>Close ${icons.close}</button>
      </div>
      <div class="search__results" data-search-results></div>
    </div>
  </div>`;
}

export function mountShell() {
  document.body.insertAdjacentHTML(
    'afterbegin',
    `<div class="progress" data-progress></div>
     <div class="curtain is-cover" data-curtain><div class="curtain__logo">${[...'ORÉNE'].map((c) => `<span>${c}</span>`).join('')}</div><div class="curtain__count" data-curtain-count></div></div>
     <div class="cursor" data-cursor-el><span class="cursor__dot"></span><span class="cursor__ring"><em>View</em></span></div>
     <div class="toast" data-toast role="status" aria-live="polite"></div>
     ${headerHTML()}${menuHTML()}${searchHTML()}`
  );
  const footSlot = document.querySelector('[data-footer]');
  if (footSlot) footSlot.outerHTML = footerHTML();
  document.documentElement.classList.remove('preboot');

  const countEl = document.querySelector('[data-cart-count]');
  const paint = () => {
    const n = cart.count();
    countEl.textContent = n;
    countEl.classList.toggle('is-empty', n === 0);
  };
  paint();
  cart.subscribe(() => {
    paint();
    countEl.classList.remove('bump');
    void countEl.offsetWidth;
    countEl.classList.add('bump');
  });
}

let toastTimer;
export function toast(html) {
  const el = document.querySelector('[data-toast]');
  el.innerHTML = html;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
}

export function addedToast(id) {
  const p = byId(id);
  toast(`<img src="${p.img}" alt=""><div><strong>${p.name}</strong><span>Added to your bag</span></div><a href="cart.html" class="u-link">View bag</a>`);
}
