// Catalog + cart state. Everything lives in the browser (localStorage);
// nothing is sent anywhere — this is a front-end prototype.

const A = '/assets/';

export const PRODUCTS = [
  {
    id: 'aurelia-mesh', name: 'Aurelia Mesh', price: 450, was: 562.5, img: A + 'watch-aurelia-mesh.webp',
    collection: 'Aurelia', size: 32, movement: 'Automatic', strap: 'Mesh', ref: 'AURAM01', sku: 'AM01-32-RG-BLK',
    dial: 'Ivory', caseMat: '316L Stainless Steel', thickness: '7.2 mm', stock: 15,
    tagline: 'Designed to make a lasting impression.',
  },
  {
    id: 'noir-edge', name: 'Noir Edge', price: 510, img: A + 'watch-noir-edge.webp',
    collection: 'Noir', size: 36, movement: 'Quartz', strap: 'Mesh', ref: 'NOIRE02', sku: 'NE02-36-BK-RG',
    dial: 'Onyx Black', caseMat: 'Black PVD Steel', thickness: '7.8 mm', stock: 9,
    tagline: 'Designed to make a lasting impression.',
  },
  {
    id: 'aurelia-pearl', name: 'Aurelia Pearl', price: 475, img: A + 'watch-aurelia-pearl.webp',
    collection: 'Aurelia', size: 40, movement: 'Automatic', strap: 'Bracelet', ref: 'AURAP03', sku: 'AP03-40-ST-BK',
    dial: 'Midnight Black', caseMat: '316L Stainless Steel', thickness: '9.4 mm', stock: 12,
    tagline: 'Quiet strength, polished for every day.',
  },
  {
    id: 'elan-rose', name: 'Élan Rose', price: 420, img: A + 'watch-aurelia-rose.webp',
    collection: 'Élan', size: 34, movement: 'Quartz', strap: 'Mesh', ref: 'ELANR04', sku: 'ER04-34-RG-IV',
    dial: 'Champagne', caseMat: 'Rose Gold PVD Steel', thickness: '6.9 mm', stock: 21,
    tagline: 'Warm light, worn close.',
  },
  {
    id: 'classique-steel', name: 'Classique Steel', price: 395, img: A + 'watch-aurelia-pearl.webp',
    collection: 'Classique', size: 38, movement: 'Quartz', strap: 'Bracelet', ref: 'CLASS05', sku: 'CS05-38-ST-BK',
    dial: 'Graphite', caseMat: '316L Stainless Steel', thickness: '8.6 mm', stock: 18,
    tagline: 'A modern classic, made to last.',
  },
  {
    id: 'classique-rose', name: 'Classique Rose', price: 435, img: A + 'watch-aurelia-mesh.webp',
    collection: 'Classique', size: 36, movement: 'Automatic', strap: 'Mesh', ref: 'CLASR06', sku: 'CR06-36-RG-IV',
    dial: 'Ivory', caseMat: 'Rose Gold PVD Steel', thickness: '7.4 mm', stock: 7,
    tagline: 'Soft gold, considered lines.',
  },
  {
    id: 'noir-edge-mini', name: 'Noir Edge Mini', price: 385, img: A + 'watch-noir-edge.webp',
    collection: 'Noir', size: 32, movement: 'Quartz', strap: 'Mesh', ref: 'NOIRM07', sku: 'NM07-32-BK-RG',
    dial: 'Onyx Black', caseMat: 'Black PVD Steel', thickness: '7.1 mm', stock: 11,
    tagline: 'All the presence, a smaller wrist.',
  },
  {
    id: 'aurelia-rose', name: 'Aurelia Rose', price: 465, img: A + 'watch-aurelia-rose.webp',
    collection: 'Aurelia', size: 38, movement: 'Automatic', strap: 'Mesh', ref: 'AURAR08', sku: 'AR08-38-RG-CH',
    dial: 'Champagne', caseMat: 'Rose Gold PVD Steel', thickness: '8.2 mm', stock: 6,
    tagline: 'Golden hour, every hour.',
  },
  {
    id: 'noir-edge-ceramic', name: 'Noir Edge Ceramic', price: 540, img: A + 'watch-noir-edge.webp',
    collection: 'Noir', size: 40, movement: 'Automatic', strap: 'Mesh', ref: 'NOIRC09', sku: 'NC09-40-CE-RG',
    dial: 'Onyx Black', caseMat: 'High-Tech Ceramic', thickness: '9.0 mm', stock: 4,
    tagline: 'Scratch-proof ceramic, endlessly dark.',
  },
];

export const STRAPS = [
  { key: 'mesh-black', label: 'Stainless Steel Mesh', color: '#1a1a1a' },
  { key: 'mesh-rose', label: 'Rose Gold Mesh', color: '#a3723f' },
  { key: 'leather', label: 'Cognac Leather Strap', color: '#7a4a28' },
];

export const TAX_RATE = 0.083;
export const PROMOS = { ORENE10: 0.1, WELCOME15: 0.15 };

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const KEY = 'orene-cart-v1';
const listeners = new Set();

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  // First visit: start with the two pieces shown in the Figma bag screen.
  const seed = { items: [{ id: 'aurelia-mesh', qty: 1, strap: 'mesh-black' }, { id: 'noir-edge', qty: 1, strap: 'mesh-black' }], promo: null };
  localStorage.setItem(KEY, JSON.stringify(seed));
  return seed;
}

let state = read();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn(state));
}

export const cart = {
  get items() { return state.items; },
  get promo() { return state.promo; },
  count() { return state.items.reduce((s, i) => s + i.qty, 0); },
  add(id, qty = 1, strap = 'mesh-black') {
    const hit = state.items.find((i) => i.id === id && i.strap === strap);
    if (hit) hit.qty += qty; else state.items.push({ id, qty, strap });
    save();
  },
  setQty(index, qty) {
    if (!state.items[index]) return;
    state.items[index].qty = Math.max(1, Math.min(9, qty));
    save();
  },
  remove(index) { state.items.splice(index, 1); save(); },
  clear() { state.items = []; state.promo = null; save(); },
  applyPromo(code) {
    const c = (code || '').trim().toUpperCase();
    if (!PROMOS[c]) return false;
    state.promo = c; save(); return true;
  },
  totals() {
    const subtotal = state.items.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.qty, 0);
    const discount = state.promo ? subtotal * PROMOS[state.promo] : 0;
    const tax = (subtotal - discount) * TAX_RATE;
    return { subtotal, discount, tax, total: subtotal - discount + tax };
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

// Keep tabs in sync.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) { state = read(); listeners.forEach((fn) => fn(state)); }
});
