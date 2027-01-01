/* Each game puts itself here under its number: 1 learn.js, 2 practice.js, 3 water.js, 4 dove.js, 5 lamp.js. The engine is game.js. */
const GAME = {};
const T = (es, en) => es === en ? es : `<span class="t" lang="es">${es}</span><span class="t" lang="en">${en}</span>`;
const svg = (d, w = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), list: svg('<path d="M4 6.5h16M4 12h16M4 17.5h10"/>'), next: svg('<path d="m9 5 7 7-7 7"/>'), back: svg('<path d="m15 5-7 7 7 7"/>'), ok: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
  on: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'), off: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
  again: svg('<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5"/>')
};
