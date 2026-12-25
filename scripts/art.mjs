// The product drawings of the Figma pages, redrawn as SVG for test data and for the login and landing pages.
//   node scripts/art.mjs    writes public/images/*.svg
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">${body}</svg>`;

export const sneaker = (body, line, sole) => svg(111, 61, `<g transform="translate(2 2)" stroke-linejoin="round" stroke-linecap="round" stroke="${line}" stroke-width="1.6">
<path d="M0 43 1 9Q2 3 8 1.500 17-.5 27 6l10-5 6 9Q55 22 88 25q17 2 19 19z" fill="${body}"/>
<path d="M1 22h15q6 1 9 21M85 25q-13 4-13 18M36 17l10-6M42 22l10-6M48 26l10-6"/>
<path d="M0 43h107v5q0 8-8 8H8q-8 0-8-8z" fill="${sole}"/></g>`);
export const shoe = (body, line, sole, heel = sole) => svg(107, 54, `<g transform="translate(1 1)">
<path d="M1 40Q-1 16 3 3q13-5 21 0l10-2 7 9q9 8 25 10l19 3q19 3 19 17z" fill="${body}"/>
<path d="M24 3q8 22 22 37M36 14l9-4M40 19l10-5M46 22l9-5" stroke="${line}" stroke-width="1.800" stroke-linecap="round"/>
<path d="M0 40h105v5H0z" fill="${sole}"/><path d="M0 40h31v12H0z" fill="${heel}"/></g>`);
const jacket = 'M36 0 11 9Q8 10 7 15L0 73l16 4 5-38v57h62V39l5 38 15-4-7-58q-1-5-4-6L67 0 51 9z';
export const biker = () => svg(103, 97, `<path d="${jacket}" fill="#2a282b"/><path d="M36 0 25 24l22 12 4-27zM67 0l10 22-20 13-6-26z" fill="#454247"/>
<path d="M48 33 39 96" stroke="#b5afa4" stroke-width="2"/><path d="m26 66 8 3M62 57l11-6" stroke="#b5afa4" stroke-width="2"/>`);
export const bomber = () => svg(103, 95, `<path d="M36 1 11 9Q8 10 7 15L0 71l16 4 6-36v55h59V39l6 36 16-4-7-56q-1-5-4-6L66 1q-15 7-30 0z" fill="#5c6142"/>
<path d="M36 1q15 7 30 0l3 5q-18 10-36 0zM22 85h59v9H22zM1 63.500l16 4-.6 3-16-4zM102 63.500l-16 4 .6 3 16-4z" fill="#3b3f28"/>
<path d="M51 11v74M31 58l8 9M71 58l-8 9" stroke="#3b3f28" stroke-width="1.8" stroke-linecap="round"/>`);
export const suit = (body, dark) => svg(103, 106, `<path d="M36 2h31L51 46z" fill="#fff"/>
<path d="M36 0 11 9Q8 10 7 15L0 73l16 4 5-38v66h62V39l5 38 15-4-7-58q-1-5-4-6L67 0 51 46z" fill="${body}"/>
<path d="m36 0 15 46v12L33 33l5-3-8-10zM67 0 51 46v12l18-25-5-3 8-10z" fill="${dark}"/><path d="M51 56v50" stroke="${dark}" stroke-width="1.600"/>`);
export const trousers = (body, line) => svg(59, 107, `<path d="M8 0h43l8 107H36L29.500 38 23 107H0z" fill="${body}"/>
<path d="M8 7h43M29.500 7v31M9 9l6 12M50 9l-6 12M15 13l-4 92M44 13l4 92" stroke="${line}" stroke-width="1.500"/>`);

export const art = {
  'ZL-SN-001': () => sneaker('#ffffff', '#8e8d88', '#ffffff'), 'ZL-SN-004': () => sneaker('#7a2e35', '#4a171c', '#f0e2c8'),
  'ZL-JA-002': biker, 'ZL-JA-003': bomber, 'ZL-JA-004': () => suit('#2d3a55', '#1d2740'),
  'ZL-SU-001': () => suit('#25304a', '#151e33'), 'ZL-SU-002': () => suit('#77787c', '#55565a'),
  'ZL-TR-002': () => trousers('#b79f70', '#8d7747'), 'ZL-TR-003': () => trousers('#2b2b2c', '#5a5a5c'),
  'ZL-SH-001': () => shoe('#5b3823', '#3a2113', '#1c1c1c'), 'ZL-SH-002': () => shoe('#b07a41', '#7d5227', '#3f2513'),
  'ZL-SH-003': () => shoe('#2b3654', '#18203a', '#6b3f27'),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = {
    'biker-jacket': biker(), 'bomber-jacket': bomber(), 'khaki-trousers': trousers('#b79f70', '#8d7747'),
    'sneaker-burgundy': sneaker('#7a2e35', '#4a171c', '#f0e2c8'), 'sneaker-white': sneaker('#ffffff', '#1c1c1c', '#ffffff'),
  };
  for (const [name, body] of Object.entries(files)) await writeFile(new URL(`../public/images/${name}.svg`, import.meta.url), body);
  console.log(Object.keys(files).join(', '));
}
