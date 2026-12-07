// Shared drawing primitives. The diagram topology and example data are authored
// separately for every concept; these helpers only handle typography and SVG.
import { escape } from '../ui.mjs';

export const palette = [
  { ink: '#1768b6', pale: '#e8f3ff', line: '#a4c9ef' },
  { ink: '#7550b5', pale: '#f2ecff', line: '#cbb7ee' },
  { ink: '#087d5b', pale: '#e4f6ee', line: '#9bd7bf' },
  { ink: '#a36107', pale: '#fff4dc', line: '#edcd8c' },
  { ink: '#bc4a61', pale: '#ffecf0', line: '#edb4c0' },
];
export const ink = '#172c47', muted = '#4b6079', navy = '#123a69';
export const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
export const measure = (value, size, mono = false) => [...String(value)].reduce((n, c) =>
  n + (mono ? .65 : /[MW@%#]/.test(c) ? 1.04 : /[ilI.,'!:| ]/.test(c) ? .38 : /[A-Z0-9]/.test(c) ? .76 : .65) * size, 0);

export function wrap(value, width, size = 21, mono = false) {
  if (width < size * 2) throw new Error('Text box is too narrow: ' + width);
  const lines = []; let line = '';
  for (let word of clean(value).split(' ')) {
    if (!word) continue;
    if (line && measure(line + ' ' + word, size, mono) > width) { lines.push(line); line = ''; }
    while (measure(word, size, mono) > width) {
      let cut = 1;
      while (cut < word.length && measure(word.slice(0, cut + 1), size, mono) <= width) cut++;
      lines.push(word.slice(0, cut)); word = word.slice(cut);
    }
    if (word) line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export function text(lines, x, y, size = 21, color = ink, weight = 500, options = {}) {
  if (!Array.isArray(lines)) lines = [String(lines)];
  const { leading = Math.ceil(size * 1.35), anchor = 'start', mono = false } = options;
  return lines.map((line, i) => `<text x="${x}" y="${y + i * leading}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${mono ? ' font-family="DejaVu Sans Mono,monospace" xml:space="preserve"' : ''}>${escape(line)}</text>`).join('');
}

export const rect = (x, y, w, h, fill = '#fff', stroke = 'none', r = 14) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
export const circle = (x, y, radius, fill, stroke = 'none') => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.7"/>`;
export const group = (markup, x, y) => `<g transform="translate(${x} ${y})">${markup}</g>`;

export function pathArrow(path, color = palette[0].ink, dashed = false, width = 3) {
  const colorIndex = palette.findIndex(p => p.ink === color);
  const marker = colorIndex < 0 ? 'arrow-dark' : 'arrow-' + colorIndex;
  return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="8 7"' : ''} marker-end="url(#${marker})"/>`;
}

export const defs = () => `<defs>${[...palette.map(p => p.ink), navy].map((c, i) => `<marker id="${i === palette.length ? 'arrow-dark' : 'arrow-' + i}" markerWidth="9" markerHeight="9" refX="7.5" refY="4.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L9 4.5 L0 9 Z" fill="${c}"/></marker>`).join('')}<linearGradient id="banner" x1="0" x2="1"><stop stop-color="#123a69"/><stop offset="1" stop-color="#215a90"/></linearGradient></defs>`;

// Small original vector illustrations. These have stable geometry so the image
// stays self contained, crisp when enlarged, and independent of emoji fonts.
export function icon(name = 'document', x = 0, y = 0, size = 44, color = palette[0].ink) {
  const base = `stroke="${navy}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const shapes = {
    person: `<circle cx="24" cy="13" r="9" fill="#ffd5ab"/><path d="M15 11c-2-13 22-13 18 2l-5-7-13 5" fill="${navy}"/><path d="M7 46V35c0-15 34-15 34 0v11" fill="${color}"/><path d="m18 28 6 8 6-8" fill="#fff" stroke="none"/><circle cx="21" cy="13" r="1" fill="${navy}" stroke="none"/><circle cx="27" cy="13" r="1" fill="${navy}" stroke="none"/>`,
    chef: `<path d="M11 18V9C2 1 18-5 23 3 30-4 45 2 37 10v8Z" fill="#fff"/><circle cx="24" cy="25" r="9" fill="#ffd5ab"/><path d="M7 48V42c0-16 34-16 34 0v6" fill="#fff"/><path d="M23 37v9m5-5h1m-1 4h1"/>`,
    box: `<path d="M5 13 24 4l19 9v26L24 48 5 39Z" fill="#e7b477"/><path d="m5 13 19 9 19-9M24 22v26M15 8l19 9v10l-8-4V13" fill="#ffdda6"/><path d="m10 30 8 4m-8 2 5 2"/>`,
    document: `<path d="M9 3h23l9 10v34H9Z" fill="#fff"/><path d="M32 3v11h9" fill="#c7e0ff"/><path d="M16 22h18m-18 7h18m-18 7h12" stroke="${color}" stroke-width="3"/>`,
    clock: `<circle cx="24" cy="26" r="20" fill="#fff"/><path d="M24 12v14l11 6" stroke="${color}" stroke-width="3"/><path d="M18 2h12m-6 0v4"/>`,
    lock: `<path d="M13 23V14a11 11 0 0 1 22 0v9" fill="none" stroke-width="4"/><rect x="6" y="21" width="36" height="26" rx="6" fill="#ffd16f"/><circle cx="24" cy="32" r="3" fill="${navy}"/><path d="M24 34v6"/>`,
    key: `<circle cx="14" cy="17" r="10" fill="#ffd16f"/><path d="m21 24 21 20 5-5-6-6-5 3-3-7-6-2" fill="#ffd16f"/><circle cx="11" cy="14" r="3" fill="#fff"/>`,
    cpu: `<rect x="9" y="9" width="30" height="30" rx="5" fill="${color}"/><rect x="16" y="16" width="16" height="16" rx="2" fill="#fff"/><path d="M15 2v7m9-7v7m9-7v7M15 39v7m9-7v7m9-7v7M2 15h7m-7 9h7m-7 9h7M39 15h7m-7 9h7m-7 9h7"/>`,
    memory: `<rect x="2" y="13" width="44" height="24" rx="3" fill="#9cd9bd"/><path d="M7 37v6m8-6v6m8-6v6m8-6v6m8-6v6"/><path d="M8 18h8v13H8Zm12 0h8v13h-8Zm12 0h8v13h-8Z" fill="${navy}"/>`,
    queue: `<rect x="2" y="13" width="44" height="24" rx="4" fill="#fff"/><path d="M16 13v24m15-24v24"/><rect x="5" y="17" width="8" height="16" rx="2" fill="${color}" stroke="none"/><path d="M4 5h34l-5-4m5 4-5 4" stroke="${color}"/>`,
    tree: `<path d="M24 12v12M9 37V24h30v13" fill="none"/><rect x="16" y="1" width="16" height="14" rx="4" fill="${color}"/><rect x="1" y="34" width="16" height="13" rx="4" fill="#d1e7ff"/><rect x="31" y="34" width="16" height="13" rx="4" fill="#d1e7ff"/>`,
    tool: `<path d="M38 4a12 12 0 0 0-15 15L4 38a6 6 0 0 0 8 8l20-20A12 12 0 0 0 45 10l-10 8-5-5Z" fill="#bfd8ed"/>`,
    shop: `<path d="M5 18h38v29H5Z" fill="#fff4df"/><path d="M2 18 8 3h32l6 15" fill="${color}"/><path d="M13 3 10 18m13-15v15M34 3l4 15" stroke="#fff" stroke-width="5"/><rect x="10" y="27" width="12" height="20" fill="#cae4ff"/><rect x="28" y="28" width="9" height="10" fill="#cae4ff"/>`,
    bell: `<path d="M7 36h34l-5-8V18a12 12 0 0 0-24 0v10Z" fill="#ffd16f"/><path d="M20 42a4 4 0 0 0 8 0M24 3v4"/>`,
    truck: `<path d="M2 10h27v29H2Z" fill="${color}"/><path d="M29 21h10l7 9v9H29Z" fill="#abd7fa"/><path d="M33 23h5l5 7H33Z" fill="#fff"/><circle cx="12" cy="40" r="6" fill="${navy}"/><circle cx="37" cy="40" r="6" fill="${navy}"/><circle cx="12" cy="40" r="2" fill="#fff"/><circle cx="37" cy="40" r="2" fill="#fff"/>`,
    book: `<path d="M24 8C18 3 6 3 2 6v35c7-3 15-2 22 3 7-5 15-6 22-3V6C42 3 30 3 24 8Z" fill="#fff"/><path d="M24 8v36M7 13l11 2m-11 6 11 2m12-8 11-2m-11 10 11-2" stroke="${color}"/>`,
    filter: `<path d="M3 6h42L29 26v17l-10-6V26Z" fill="#b8deff"/><circle cx="11" cy="12" r="2" fill="${color}"/><circle cx="23" cy="12" r="2" fill="${color}"/><circle cx="35" cy="12" r="2" fill="${color}"/>`,
    check: `<circle cx="24" cy="24" r="21" fill="#d1efdf"/><path d="m12 24 8 8 16-19" fill="none" stroke="#087d5b" stroke-width="5"/>`,
    flag: `<path d="M9 47V3m0 1h30l-6 9 6 9H9" fill="${color}"/>`,
    phone: `<rect x="11" y="1" width="26" height="46" rx="5" fill="${navy}"/><rect x="14" y="7" width="20" height="31" rx="1" fill="#d5efff"/><circle cx="24" cy="42" r="1.5" fill="#fff"/>`,
    gear: `<path d="m20 2 8 0 2 7 7-2 6 6-3 7 7 4-2 8-8 1-2 7-8 2-5-6-7 3-6-6 3-7-7-4 2-8 8-1 2-7Z" fill="#9dd8ca"/><circle cx="24" cy="24" r="8" fill="#fff"/>`,
  };
  return `<g transform="translate(${x} ${y}) scale(${size / 48})" ${base}>${shapes[name] || shapes.document}</g>`;
}

export function labelBox(label, x, y, width, color = muted, size = 18) {
  const lines = wrap(label, width - 14, size), h = lines.length * Math.ceil(size * 1.3) + 12;
  return { markup: rect(x, y, width, h, '#fff', '#d4deea', 8) + text(lines, x + width / 2, y + size + 4, size, color, 650, { anchor: 'middle' }), height: h };
}
