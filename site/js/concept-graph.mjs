import { threadFrames } from './stories/photo.mjs';
import { escape } from './ui.mjs';

function words(text, width) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const last = lines.length - 1;
    if (lines[last] && lines[last].length + word.length + 1 > width) lines.push(word);
    else lines[last] += (lines[last] ? ' ' : '') + word;
  }
  return lines;
}

function lines(text, x, y, width, size, fill, weight = 500) {
  return words(text, width)
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * (size + 3)}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="middle">${escape(line)}</text>`,
    )
    .join('');
}

const border = '#485d79';
const bright = '#89f1d7';

function photoProcess(step) {
  const frame = threadFrames[step];
  const node = (x, y, w, h, color) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#192b3c" stroke="${color}" stroke-width="2"/>`;
  const edge = (x, y, tx, ty, color, active) => {
    const mid = (x + tx) / 2,
      d = `M${x} ${y} C${mid} ${y} ${mid} ${ty} ${tx} ${ty}`;
    return (
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="2"/><path d="M${tx - 7} ${ty - 4} l7 4 -7 4" fill="none" stroke="${color}" stroke-width="2"/>` +
      (active
        ? `<path class="flow-pulse" d="${d}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 17"/>`
        : '')
    );
  };
  let edges = '',
    workers = '',
    memory = '';
  for (const [i, name] of ['A', 'B'].entries()) {
    const y = 78 + i * 74,
      color = step > i ? ['#f0c789', '#94c5ff'][i] : border;
    edges += edge(143, 115, 228, y, color, step === i + 1);
    workers +=
      node(229, y - 23, 155, 46, color) +
      lines('Worker ' + name, 306, y - 3, 18, 15, color, 650) +
      lines(frame.workers[i], 306, y + 14, 22, 13, '#cbd9e5');
    for (let j = 0; j < 2; j++) {
      const k = i * 2 + j,
        py = 56 + k * 35;
      if (step > i) edges += edge(384, y, 506, py, color, frame.writes.includes(k));
      memory +=
        node(508, py - 13, 122, 27, frame.writes.includes(k) ? bright : border) +
        lines('[' + k + ']    ' + frame.pixels[k], 569, py + 5, 22, 15, '#d2e9fd', 650);
    }
  }
  return (
    lines('One photo editor process', 105, 22, 32, 14, '#a8c6df', 650) +
    lines('Worker stacks', 306, 22, 24, 14, '#a8c6df', 650) +
    lines('Shared pixel buffer', 567, 22, 24, 14, '#a8c6df', 650) +
    edges +
    node(12, 88, 131, 53, bright) +
    lines('Main thread', 77, 110, 18, 16, bright, 700) +
    lines(frame.main, 77, 129, 20, 13, '#d7ebe7') +
    workers +
    memory +
    lines('starts', 185, 100, 12, 12, '#9db0c8') +
    lines('edits', 443, 102, 12, 12, '#9db0c8')
  );
}

function sceneFrame(scene, step) {
  if (scene.steps.length === 7) return photoProcess(step);
  const positions = [
    [102, 76],
    [330, 76],
    [558, 76],
  ];
  const w = 170,
    h = 88;
  const edges = [
    [0, 1],
    [1, 2],
  ];
  let markup = '';
  for (const [from, to] of edges) {
    const [x, y] = positions[from],
      [tx, ty] = positions[to];
    const dir = Math.sign(tx - x);
    const start = x + (dir * w) / 2,
      end = tx - dir * (w / 2 + 6);
    const mid = (start + end) / 2;
    const d = `M ${start} ${y} C ${mid} ${y}, ${mid} ${ty}, ${end} ${ty}`;
    const active = step === to;
    const color = active ? bright : border;
    markup += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${active ? 3 : 2}"/><path d="M ${end - dir * 6} ${ty - 4} l ${dir * 6} 4 l ${-dir * 6} 4" fill="none" stroke="${color}" stroke-width="2"/>`;
    if (active)
      markup += `<path class="flow-pulse" d="${d}" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3" stroke-dasharray="3 18"/>`;
  }
  for (const [i, [action, value]] of scene.steps.entries()) {
    const [x, y] = positions[i],
      active = i === step;
    const color = active ? bright : i < step ? '#a8bfd9' : '#8496af';
    markup += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12" stroke="${active ? bright : border}" stroke-width="${active ? 2.5 : 1.3}" fill="${active ? '#193b3d' : '#1a293b'}"/>`;
    markup += `<circle cx="${x}" cy="${y - h / 2}" r="13" fill="${active ? bright : '#34475e'}"/><text x="${x}" y="${y - h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${active ? '#102925' : '#e0ebf7'}">${i + 1}</text>`;
    markup += lines(action, x, y - 11, 23, 15, color, 700) + lines(value, x, y + 14, 20, 13, '#d0dbea');
  }
  return markup;
}

function portraitFrame(scene, step) {
  return scene.steps
    .map(([action, value], i) => {
      const y = 12 + i * 54;
      const tint = i === step ? bright : '#b4c5d8';
      return `<g>${i ? `<path d="M28 ${y - 17} v20 m-4 -5 4 5 4 -5" fill="none" stroke="${tint}" stroke-width="2"/>` : ''}
      <rect x="8" y="${y}" width="314" height="42" rx="9" fill="${i === step ? '#193b3d' : '#1a293b'}" stroke="${i === step ? bright : border}"/>
      <circle cx="28" cy="${y + 20}" r="11" fill="${i === step ? bright : '#41536b'}"/><text x="28" y="${y + 24}" text-anchor="middle" font-size="12" fill="${i === step ? '#102925' : '#fff'}">${i + 1}</text>
      <text x="49" y="${y + 16}" font-size="13" fill="${tint}" font-weight="700">${escape(action)}</text><text x="49" y="${y + 33}" font-size="12" fill="#d0dbea">${escape(value)}</text></g>`;
    })
    .join('');
}

export function conceptGraph(scene, index = 0, animated = false, portrait = false, model) {
  const count = scene.steps.length;
  const width = portrait ? 330 : 660;
  const diagramHeight = portrait ? count * 54 + 11 : count === 7 ? 205 : 143;
  const height = diagramHeight + (model && !portrait ? 74 : 0);
  function frame(i) {
    if (portrait) return portraitFrame(scene, i);
    const state = model
      ? model.regions
          .map((region, n) => {
            const x = 110 + 220 * n,
              tokens = model.frames[i][n];
            return (
              lines(region, x, diagramHeight + 12, 29, 13, '#95afc9', 650) +
              lines(tokens.join(' · ') || '—', x, diagramHeight + 37, 26, 13, bright)
            );
          })
          .join('')
      : '';
    return sceneFrame(scene, i) + state;
  }
  const frames = animated ? scene.steps.map((_, i) => i) : [index];
  const css = animated
    ? frames
        .map((i) => {
          const start = (i * 100) / count,
            end = ((i + 1) * 100) / count;
          const keys =
            i === 0
              ? `0%{opacity:1}${end}%{opacity:0}100%{opacity:0}`
              : `0%{opacity:0}${start}%{opacity:1}${end}%{opacity:0}100%{opacity:0}`;
          return `@keyframes step${i}{${keys}} .frame-${i}{animation:step${i} ${count * 3}s steps(1,end) infinite}`;
        })
        .join('')
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="concept-graph ${portrait ? 'graph-narrow' : 'graph-wide'}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(scene.title)}" font-family="system-ui,sans-serif">
    <title>${escape(scene.title)}</title><desc>${escape(scene.steps.map(([a, v]) => a + ' · ' + v).join('. '))}</desc>
    <style>${css} @keyframes along{to{stroke-dashoffset:-42}} .flow-pulse{animation:along 1.6s linear 1} @media(prefers-reduced-motion:reduce){.flow-pulse,g[class^="frame-"]{animation:none!important}}</style>
    <rect width="${width}" height="${height}" rx="12" fill="#101c2b"/>
    ${frames.map((i) => `<g class="frame-${i}" opacity="${animated && i ? 0 : 1}">${frame(i)}</g>`).join('')}
  </svg>`;
}

export const responsiveGraph = (scene, index, model) =>
  conceptGraph(scene, index, false, false, model) + conceptGraph(scene, index, false, true, model);
