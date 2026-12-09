import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/oranienbaum/400.css';
import './styles/main.css';

import { mountShell } from './js/shell.js';
import { initMotion } from './js/motion.js';

const pages = {
  index: () => import('./js/pages/home.js'),
  collection: () => import('./js/pages/collection.js'),
  product: () => import('./js/pages/product.js'),
  about: () => import('./js/pages/about.js'),
  contact: () => import('./js/pages/contact.js'),
  cart: () => import('./js/pages/cart.js'),
  checkout: () => import('./js/pages/checkout.js'),
  confirmation: () => import('./js/pages/confirmation.js'),
};

mountShell();
const key = document.body.dataset.page;
// Page modules render their dynamic markup first, so splits/reveals see it.
(async () => {
  const mod = pages[key] ? await pages[key]() : {};
  await mod.render?.();
  await initMotion();
  mod.animate?.();
})();
