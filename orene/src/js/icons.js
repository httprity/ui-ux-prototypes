const s = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const icons = {
  menu: s('<path d="M3 5.5h18M9 12h12M9 18.5h12M3.6 11v8"/>'),
  search: s('<circle cx="11" cy="11" r="8"/><path d="m21 21-3.6-3.6"/>'),
  user: s('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.7c1.3-2.3 3.4-3.5 5.8-3.5s4.5 1.2 5.8 3.5"/>'),
  bag: s('<path d="M2.5 3.5h2.6l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21 7.5H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/>'),
  close: s('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>'),
  eye: s('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
  arrowL: s('<path d="M19 12H5m6-6-6 6 6 6"/>'),
  arrowR: s('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
  arrowDown: s('<path d="M12 5v14m-6-6 6 6 6-6"/>'),
  chevron: s('<path d="m6 9 6 6 6-6"/>'),
  chevronR: s('<path d="m9 6 6 6-6 6"/>'),
  trash: s('<path d="M4 7h16M10 11v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
  check: s('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  card: s('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  minus: s('<path d="M5 12h14"/>'),
  star: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path class="star-fill" d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" fill="currentColor"/></svg>',
  diamond: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4h10l4 5-9 11L3 9l4-5Z" fill="currentColor"/><path d="M3 9h18M9 4l3 16 3-16" stroke="#fff" stroke-width="1" fill="none"/></svg>',
  starSolid: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6L12 2Z" fill="currentColor"/></svg>',
};

export const stars = (n = 5, cls = '') =>
  `<span class="stars ${cls}" aria-label="${n} out of 5 stars">${Array.from({ length: 5 }, (_, i) => `<i class="${i < Math.round(n) ? 'on' : ''}">${icons.star}</i>`).join('')}</span>`;
