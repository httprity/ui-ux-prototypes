/* The menu. img = cut-out in public/img, cat = shop category, flavour = shop filter */
export const products = [
  { id: 'triple-chocolate', name: 'Triple Chocolate', img: 'p-tub-choc', price: 48, cat: 'Scoops', flavour: 'Chocolate', tint: '#3b2418',
    blurb: 'Rich dark chocolate blended with crunchy cookies for ultimate chocolate lovers.' },
  { id: 'brownie-chocobar', name: 'Brownie Chocobar', img: 'p-bar', price: 12.89, cat: 'Bars', flavour: 'Chocolate', tint: '#7a4a2a',
    blurb: "Made with premium cocoa and real brownie pieces, it's the perfect grab-and-go dessert for satisfying your sweet cravings, whether you're taking a break, hanging out with friends, or simply treating yourself." },
  { id: 'vanilla-sundae', name: 'Vanilla Sundae', img: 'p-sundae', price: 18, cat: 'Sundaes', flavour: 'Vanilla', tint: '#f3e3c3',
    blurb: 'Soft-serve vanilla piled high with fudge drizzle, rainbow sprinkles, a wafer roll and a cherry on top.' },
  { id: 'choco-swirl-cone', name: 'Choco Swirl Cone', img: 'p-cone-choc', price: 9, cat: 'Cones', flavour: 'Chocolate', tint: '#5a3220',
    blurb: 'A tall swirl of silky chocolate soft-serve in a crunchy waffle cone.' },
  { id: 'strawberry-swirl-cone', name: 'Strawberry Swirl', img: 'p-cone-pink', price: 9, cat: 'Cones', flavour: 'Strawberry', tint: '#e98fa4',
    blurb: 'Real strawberry soft-serve, speckled with fruit, in a crunchy waffle cone.' },
  { id: 'blueberry-cheesecake', name: 'Blueberry Cheese', img: 'p-tub-blue', price: 48, cat: 'Scoops', flavour: 'Blueberry', tint: '#8a7cc4',
    blurb: 'Creamy cheesecake ice cream rippled with blueberry jam and buttery biscuit crumbs.' },
  { id: 'strawberry-shortcake', name: 'Strawberry Shortcake', img: 'p-tub-straw', price: 48, cat: 'Scoops', flavour: 'Strawberry', tint: '#e58b98',
    blurb: 'Sweet strawberry ice cream with chunks of golden shortcake and a berry swirl.' },
];

export const byId = (id) => products.find((p) => p.id === id) || products[1];
export const money = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)} USD`;
