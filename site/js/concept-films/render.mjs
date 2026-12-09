import { escape } from '../ui.mjs';
import { icon, measure, wrap } from '../visual-guides/drawing.mjs';
import { storyObject } from './objects.mjs';
import { stationCast } from './stations.mjs';

const ink = '#203938',
  quiet = '#44635d',
  paper = '#f8f4e8',
  green = '#13624e';
const outline = 'stroke="#284842" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const path = (d, color = ink, width = 2, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const box = (x, y, w, h, fill, r = 4, stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const disk = (x, y, r, fill, stroke = 'none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const pen = (x, y, str, size = 17, weight = 600, color = ink, align = 'start') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${align}">${escape(str)}</text>`;
const group = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const letter = (i) => String.fromCharCode(65 + i);

// Both SVG playback and exported stills sample the same piecewise motion.
function tween(type, stops, progress, animate, artwork) {
  const position = progress * (stops.length - 1);
  const lower = Math.floor(position),
    upper = Math.min(lower + 1, stops.length - 1);
  const values = stops[lower].map((n, i) => +(n + (stops[upper][i] - n) * (position - lower)).toFixed(2));
  const motion = animate
    ? `<animateTransform attributeName="transform" type="${type}" values="${stops.map((s) => s.join(' ')).join(';')}" dur="0.9s" fill="freeze"/>`
    : '';
  return `<g transform="${type}(${values.join(' ')})">${motion}${artwork}</g>`;
}

function apparatus(kind, active, i, progress, motion) {
  const shifted = (stops, art) => tween('translate', stops, active ? progress : 1, active && motion, art);
  const tilted = (angles, x, y, art) =>
    tween(
      'rotate',
      angles.map((a) => [a, x, y]),
      active ? progress : 1,
      active && motion,
      art,
    );
  const enamel = active ? '#8ecbb3' : '#bccbc0',
    dark = active ? green : '#6e827a';
  switch (kind) {
    case 'desks':
      return (
        box(-47, 9, 94, 8, '#c7a582', 3, ink) +
        path('M-38 17v12m76-12v12') +
        box(-30, -31, 54, 36, '#fefcf1', 3, ink) +
        path('M-20 -20H10m-30 9H3', dark, 3) +
        shifted(
          [
            [-12, -4],
            [0, 0],
          ],
          box(13, -7, 26, 16, enamel, 2, ink) + path('M18 -2h14', dark),
        )
      );
    case 'shelves':
      return (
        box(-46, -36, 92, 65, '#c6ad88', 3, ink) +
        box(-40, -29, 80, 22, '#f5edda') +
        box(-40, 0, 80, 22, '#f5edda') +
        box(-34, -24, 23, 14, enamel, 2, dark) +
        box(-5, -24, 16, 14, '#e5ba82', 2, dark) +
        shifted(
          [
            [0, 0],
            [-8, 1],
            [0, 0],
          ],
          box(i * 12 - 30, 4, 24, 15, active ? '#72bda1' : '#d3b88f', 2, dark) +
            path(`M${i * 12 - 22} 10h8`, dark),
        ) +
        path('M-45 29v4m90-4v4')
      );
    case 'queue':
      return (
        box(-49, 8, 98, 24, '#aec6b7', 11, ink) +
        [-35, -12, 12, 35]
          .map(
            (x) => disk(x, 20, 6, '#f2ecda', dark) + tilted([0, 130], x, 20, path(`M${x} 16v8`, dark, 1.5)),
          )
          .join('') +
        shifted(
          [
            [-17, 0],
            [6, 0],
          ],
          box(-18, -21, 36, 26, enamel, 3, ink) + path('M-18 -12h36M0 -21v9', dark),
        ) +
        path('M-22 -32h40m-5-5 5 5-5 5', dark)
      );
    case 'ledger':
      return (
        `<path d="M-45-32q28-6 45 4 20-10 45-4v57Q20 20 0 28q-21-9-45-3Z" fill="#f8ebc9" ${outline}/>` +
        path('M0 -26v52', dark) +
        [-17, -4, 9].map((y) => path(`M-36 ${y}h22m25 0h23`, '#ad9e79')).join('') +
        shifted(
          [
            [-15, -5],
            [-7, -2],
            [0, 0],
          ],
          path('m21 9 15-20 5 4-15 20-6 2z', dark, 2),
        )
      );
    case 'signal':
      return (
        box(-32, 2, 64, 27, enamel, 5, ink) +
        disk(13, 15, 5, '#e5bb7c', dark) +
        path('M-14 1v-29', dark, 3) +
        disk(-14, -29, 3, dark) +
        shifted(
          [
            [0, 0],
            [7, 0],
          ],
          path('M-3 -36q8 7 0 14m6-19q14 12 0 24', dark),
        ) +
        path('M-25 11h14m-14 6h14', dark)
      );
    case 'clock': {
      return (
        disk(0, -3, 29, '#f4e2b8', ink) +
        disk(0, -3, 23, active ? '#d5ebd3' : '#f5eddc', dark) +
        path('M0 -23v4m21 16h-4M0 18v-4m-21-17h4', dark) +
        path('M-9 -12l9 9', ink, 3) +
        tilted([i * 55 - 40, i * 55 + 18], 0, -3, path('M0 -3v-15', ink, 3)) +
        disk(0, -3, 2, ink) +
        path('M-17 26l-4 5m38-5 4 5')
      );
    }
    case 'gate':
      // A scanning beam marks a check, including checks that can fail.
      return (
        box(-43, 19, 86, 8, '#c2b08b', 2, ink) +
        box(-36, -25, 12, 44, enamel, 3, ink) +
        box(24, -25, 12, 44, enamel, 3, ink) +
        box(-36, -31, 72, 9, '#f5d58c', 2, ink) +
        shifted(
          [
            [0, 0],
            [0, 29],
            [0, 8],
          ],
          path('M-21 -14h42', dark, 3, 'stroke-dasharray="3 4"'),
        )
      );
    case 'workbench':
      return (
        box(-47, 13, 94, 9, '#d4aa77', 3, ink) +
        path('M-40 22v9m80-9v9') +
        tilted(
          [-18, 12, 0],
          -15,
          8,
          `<path d="m-24 6 12-19-3-10 6-7 3 10 7-2 2-9 6 8-2 10-9 3-11 23Z" fill="${enamel}" ${outline}/>`,
        ) +
        box(13, -7, 22, 17, '#e5be8d', 3, ink) +
        path('M18 -2h12m-12 6h7', dark)
      );
    case 'map':
      return (
        `<path d="m-45-18 26-9 34 9 30-9v44l-30 10-34-9-26 8Z" fill="#d8dfb5" ${outline}/>` +
        path('M-19 -26v44m34-34v42', '#a0af8c') +
        path('m-37 10 17-11 16 8L18-8l18 3', dark, 3) +
        disk(-35, 8, 3, '#fff', dark) +
        shifted(
          [
            [-35, 8],
            [-18, -2],
            [-2, 6],
            [17, -7],
          ],
          disk(0, 0, 5, '#f0ba70', dark),
        )
      );
    case 'person': {
      const skin = ['#b77b58', '#dfac82', '#98664e'][i];
      return (
        disk(-4, -24, 10, skin, ink) +
        path('M-13 -28q6-15 18 0', ink, 4) +
        `<path d="M-26 20v-18q0-16 20-16T15 2v18Z" fill="${['#84a99a', '#94a3c0', '#c9a77c'][i]}" ${outline}/>` +
        tilted([-24, 8, 0], 2, -7, path('M2 -6l12 13 18-9', skin, 6)) +
        box(-37, 19, 79, 6, '#cda77e', 2, ink) +
        path('M-30 25v7m62-7v7m-16-14 6-6h16l-4 6', dark)
      );
    }
    case 'screen':
      return (
        box(-40, -30, 80, 48, '#a7bdb9', 5, ink) +
        box(-34, -24, 68, 34, '#f0f3dd', 2) +
        path('M0 19v9m-16 1h32', dark, 4) +
        path('M-26 -15h24m-24 8h15', dark) +
        shifted(
          [
            [-6, 9],
            [5, 0],
          ],
          `<path d="m8-13 1 17 5-5 5 7 4-3-5-7 7-1Z" fill="${enamel}" ${outline}/>`,
        )
      );
    case 'gauge':
      return (
        `<path d="M-35 15a35 35 0 0 1 70 0Z" fill="#e9d7b2" ${outline}/>` +
        path('M-25 10l4-1m3-20 3 4M0 -13v5m19-4-3 4m11 15-4-1', dark) +
        tilted([-35, 8, 22], 0, 13, path('M0 13v-21', green, 3)) +
        disk(0, 13, 3, ink) +
        box(-26, 19, 52, 7, enamel, 2, ink)
      );
    case 'ticket':
      return shifted(
        [
          [-10, 5],
          [0, 0],
        ],
        `<path d="M-33-16h66v10q-9 5 0 10v11h-66V4q8-5 0-10Z" fill="#f0cc91" ${outline}/>` +
          path('M18 -13v25', dark, 2, 'stroke-dasharray="4 3"') +
          path('M-24 -5H5m-29 10h16', dark),
      );
    case 'lamp':
      return (
        disk(0, -10, 17, '#f3cf80', ink) +
        box(-10, 7, 20, 12, '#a4b7ad', 2, ink) +
        path('M-7 23H7', dark, 4) +
        shifted(
          [
            [0, 2],
            [0, -4],
            [0, 0],
          ],
          path('M0 -32v-6m21 15 5-5m-46 5-5-5', dark, 2),
        )
      );
    case 'speaker':
      return (
        box(-32, -13, 20, 25, enamel, 2, ink) +
        `<path d="m-12-12 23-17v55l-23-15Z" fill="${enamel}" ${outline}/>` +
        shifted(
          [
            [0, 0],
            [6, 0],
          ],
          path('M19-13q11 12 0 25m7-32q18 18 0 38', dark, 3),
        )
      );
    case 'photo':
      return tilted(
        [-7, 0],
        0,
        2,
        box(-31, -24, 62, 47, '#fff8dc', 3, ink) +
          disk(13, -11, 5, '#e7b166') +
          `<path d="m-26 17 15-20 11 13 8-8 17 15Z" fill="${enamel}" ${outline}/>`,
      );
    case 'plant':
      return (
        `<path d="M-16 6h32l-5 19h-22Z" fill="#ca9473" ${outline}/>` +
        tilted(
          [-9, 6, 0],
          0,
          6,
          path('M0 6v-20', dark, 3) +
            `<path d="M0-10Q-14-10-17-24-3-25 0-10Zm0 0Q1-26 16-28 14-13 0-10Z" fill="${enamel}" ${outline}/>`,
        )
      );
    case 'telescope':
      return (
        path('M0 1l-15 27M0 1l18 27m-18-25v23', dark, 3) +
        tilted(
          [-9, 5, 0],
          0,
          0,
          `<path d="m-29-1 53-24 7 14L-22 14Z" fill="${enamel}" ${outline}/>` +
            path('m17-22 8 15m-45 3 5 12', dark),
        )
      );
    case 'printer':
      return (
        box(-23, -28, 46, 20, '#fff7de', 2, ink) +
        box(-36, -12, 72, 35, enamel, 4, ink) +
        path('M-24 9h48', dark, 4) +
        disk(25, -4, 3, dark) +
        shifted(
          [
            [0, -9],
            [0, 0],
          ],
          box(-20, 12, 40, 18, '#fff4d8', 2, ink) + path('M-13 20h22', dark),
        )
      );
    case 'robot':
      return (
        box(-32, 20, 52, 9, '#b9c6b9', 3, ink) +
        tilted(
          [-12, 8, 0],
          -13,
          17,
          path('m-13 18 9-28 23-11 9 9', dark, 8) +
            disk(-3, -10, 7, enamel, ink) +
            disk(20, -21, 6, enamel, ink) +
            path('m26-14 8-5m-8 5 2 9', dark, 3),
        )
      );
    case 'bike':
      return shifted(
        [
          [-7, 0],
          [3, 0],
        ],
        [-21, 21].map((x) => disk(x, 10, 12, '#ecead8', ink)).join('') +
          path('m-21 10 13-25 13 25h-26l29-16 13 16M-13-18h13m7-6h7l7 19', dark, 3),
      );
    case 'vehicle':
      return shifted(
        [
          [-10, 0],
          [2, 0],
        ],
        icon('truck', -34, -29, 62, dark),
      );
    case 'chip':
      return (
        icon('cpu', -31, -31, 62, dark) +
        shifted(
          [
            [-5, 0],
            [3, 0],
          ],
          path('M0 -7V7', dark, 2.4),
        )
      );
    case 'paper':
      return tilted([-9, 2, 0], 0, 17, icon('document', -28, -31, 59, dark));
    case 'parcel':
      return shifted(
        [
          [-9, -5],
          [0, 0],
        ],
        icon('box', -31, -33, 62, dark),
      );
    case 'key':
      return tilted([-26, 8, 0], -10, -9, icon('key', -26, -28, 55, dark));
    case 'shop':
      return (
        icon('shop', -33, -35, 65, dark) +
        shifted(
          [
            [-3, 0],
            [4, 0],
          ],
          path('M7 -2h12', dark, 2),
        )
      );
    default:
      throw new Error('Unknown animation setting ' + kind);
  }
}

function labelLines(value, x, y, width, size, weight, color, center) {
  return wrap(value, width, size)
    .map((s, i) => pen(x, y + i * (size + 3), s, size, weight, color, center ? 'middle' : 'start'))
    .join('');
}

function layout(mobile) {
  return mobile
    ? {
        w: 390,
        h: 470,
        points: [
          [64, 117],
          [64, 251],
          [64, 385],
        ],
      }
    : {
        w: 660,
        h: 302,
        points: [
          [116, 136],
          [330, 136],
          [544, 136],
        ],
      };
}

function paintedFrame(model, cast, symbol, i, mobile, progress, motion) {
  const { w, h, points } = layout(mobile),
    frame = model.frames[i];
  const [x, y] = points[frame.focus];
  const [sx, sy] = points[frame.from ?? frame.focus];
  let art = box(0, 0, w, h, paper, 12);
  // The upper strip identifies the single object or action to follow.
  art += group(15, 10, `<g transform="scale(.8)" ${outline} fill="none">${symbol}</g>`);
  const token = 'Follow ' + frame.token;
  const topSize = measure(token, 17) > w - 116 ? 14 : 17;
  art +=
    pen(48, 28, token, topSize, 700) +
    pen(w - 17, 28, `${i + 1} / ${model.frames.length}`, 14, 650, quiet, 'end');
  art += path(`M16 45H${w - 16}`, '#cbd0bd', 1.2);
  const connector = mobile ? 'M64 117V385' : 'M116 136H544';
  if (model.kind === 'queue') {
    art += path(connector, '#637c70', 12) + path(connector, '#d0d5b7', 6, 'stroke-dasharray="3 10"');
  } else if (model.kind === 'map' || model.kind === 'signal') {
    art += path(connector, model.kind === 'map' ? '#b5a67e' : '#80a79c', 3, 'stroke-dasharray="7 6"');
  } else if (model.kind === 'shelves' || model.kind === 'workbench') {
    if (!mobile) art += box(60, 164, w - 120, 9, '#b49a78', 3);
  }
  if (frame.from !== null && frame.from !== frame.focus) {
    const route = mobile
      ? `M${sx + 15} ${sy - 28} Q${sx + 78} ${(sy + y) / 2 - 28} ${x + 15} ${y - 28}`
      : `M${sx} ${sy - 36} Q${(sx + x) / 2} 42 ${x} ${y - 36}`;
    art += path(route, '#678c80', 1.8, 'stroke-dasharray="4 5"');
  }
  for (const [j, [px, py]] of points.entries()) {
    const active = j === frame.focus;
    art += group(px, py, apparatus(cast[j], active, j, progress, motion));
    const prior = i > 0 ? model.frames[i - 1].values[j] : undefined;
    const changed = prior !== undefined && prior !== frame.values[j];
    if (mobile) {
      art +=
        disk(121, py - 23, 10, active ? green : '#e4e9da') +
        pen(121, py - 19, letter(j), 12, 750, active ? '#fff' : quiet, 'middle');
      art += labelLines(model.labels[j], 139, py - 17, 238, 16, 700, ink, false);
      art += labelLines(
        frame.values[j],
        119,
        py + 14,
        255,
        17,
        active ? 750 : 520,
        active ? green : quiet,
        false,
      );
      if (changed) art += labelLines('Was ' + prior, 119, py + 44, 255, 13, 550, quiet, false);
      if (j < 2) art += path(`M17 ${py + 68}H372`, '#d9dbce', 1);
    } else {
      art += labelLines(model.labels[j], px, 193, 195, 16, 700, ink, true);
      art += labelLines(
        frame.values[j],
        px,
        224,
        194,
        17,
        active ? 760 : 550,
        active ? green : quiet,
        true,
      );
      if (changed) art += labelLines('Was ' + prior, px, 272, 192, 13, 550, quiet, true);
      art +=
        disk(px - 44, py - 28, 9, active ? green : '#e4e9da') +
        pen(px - 44, py - 24, letter(j), 11, 750, active ? '#fff' : quiet, 'middle');
    }
  }
  // Move the tagged item between the stations that take part in this exact step.
  const point = (t) => {
    const dx = x - sx,
      dy = y - sy,
      lift = Math.sin(Math.PI * t);
    return [
      sx + dx * t + (mobile ? 18 + 25 * lift : 0),
      sy + dy * t - (mobile ? 34 : 45) - (mobile ? 0 : 26 * lift),
    ];
  };
  const stamp =
    disk(0, 0, 16, '#fff4c7', '#9f7840') +
    `<g transform="translate(-10.5 -10.5) scale(.7)" ${outline} fill="none">${symbol}</g>`;
  const [ex, ey] = point(progress),
    transfer = frame.from !== null && frame.from !== frame.focus;
  if (motion && transfer) {
    const positions = [0, 0.25, 0.5, 0.75, 1].map((t) =>
      point(t)
        .map((v) => +v.toFixed(1))
        .join(' '),
    );
    art += `<g transform="translate(${ex} ${ey})"><animateTransform attributeName="transform" type="translate" values="${positions.join(';')}" dur="0.95s" repeatCount="1" fill="freeze"/>${stamp}</g>`;
  } else {
    art += group(ex, ey, stamp);
    if (motion || (progress > 0 && progress < 1)) {
      art += `<circle cx="${ex}" cy="${ey}" r="${motion ? 17 : 17 + 8 * progress}" fill="none" stroke="#b18a3f" stroke-width="2" opacity="${motion ? 0 : 0.9 - progress * 0.6}">${motion ? '<animate attributeName="r" values="16;28" dur=".7s"/><animate attributeName="opacity" values=".85;0" dur=".7s"/>' : ''}</circle>`;
    }
  }
  return art;
}

const svgAttrs = (w, h) =>
  `xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="DejaVu Sans, sans-serif" role="img"`;
export function filmFrame(topic, index, guide, model, step, { mobile = false, motion = false } = {}) {
  const { w, h } = layout(mobile);
  return `<svg ${svgAttrs(w, h)} data-concept-film="${topic.id}/${index + 1}" data-step="${step + 1}" aria-label="${escape(guide.steps[step].title)}"><title>${escape(guide.story)}</title><desc>${escape(guide.steps[step].text)}</desc>${paintedFrame(model, stationCast(topic.id, index), storyObject(topic.id, index), step, mobile, 1, motion)}</svg>`;
}

// Standalone frames share the player artwork. Small intermediate positions also
// survive GIF rasterization, which cannot execute JavaScript or SVG animation.
export function filmFile(topic, index, guide, model, mobile = false) {
  const { w, h } = layout(mobile),
    symbol = storyObject(topic.id, index),
    cast = stationCast(topic.id, index);
  const samples = [];
  for (const [i, step] of guide.steps.entries()) {
    const wait = Math.max(3000, step.text.split(/\s+/).length * 240);
    for (const [progress, duration] of [
      [0.12, 180],
      [0.52, 190],
      [0.84, 180],
      [1, wait],
    ]) {
      samples.push({ i, progress, duration });
    }
  }
  const textWidth = w - 34;
  const captions = guide.steps.map((step) => {
    const titleRows = wrap(step.title, textWidth, 18).length;
    const resultRows = wrap(step.result, textWidth, 16).length;
    const resultY = 24 + (titleRows - 1) * 21 + 27;
    return { resultY, height: resultY + (resultRows - 1) * 19 + 16 };
  });
  const captionH = Math.max(...captions.map((c) => c.height)),
    total = samples.reduce((sum, f) => sum + f.duration, 0);
  let elapsed = 0,
    css = '',
    groups = '';
  for (const [n, f] of samples.entries()) {
    const start = (100 * elapsed) / total;
    elapsed += f.duration;
    const end = (100 * elapsed) / total;
    const rules =
      (start === 0 ? '' : `0%{opacity:0}`) +
      `${start.toFixed(4)}%{opacity:1}` +
      (n === samples.length - 1 ? '100%{opacity:1}' : `${end.toFixed(4)}%,100%{opacity:0}`);
    css += `@keyframes slide${n}{${rules}} .s${n}{animation:slide${n} ${total}ms step-end infinite;}\n`;
    const step = guide.steps[f.i];
    groups += `<g class="s${n}" data-duration="${f.duration}" opacity="${n === 0 ? 1 : 0}">${paintedFrame(model, cast, symbol, f.i, mobile, f.progress, false)}
      ${box(0, h, w, captionH, '#172d31')}${labelLines(step.title, 17, h + 25, w - 34, 18, 720, '#e4f6e9', false)}
      ${labelLines(step.result, 17, h + captions[f.i].resultY, w - 34, 16, 520, '#cee5da', false)}</g>`;
  }
  return `<svg ${svgAttrs(w, h + captionH)}><title>${escape(guide.story)}</title><desc>${escape(guide.situation)}</desc><style>@media(prefers-reduced-motion:no-preference){${css}}</style>${groups}</svg>`;
}
