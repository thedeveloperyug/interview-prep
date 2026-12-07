import { escape } from './ui.mjs';
import { threadFrames } from './stories/photo.mjs';

const text = (x, y, value, size = 19, color = '#e9f3ff', anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="600">${escape(value)}</text>`;
const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
function label(title, detail) {
  return rect(0, 372, 660, 62, '#102032') + text(16, 397, title, 20) + text(16, 420, detail, 15, '#afc6da');
}

const parcelScenes = [
  [
    ['Parcel detected', 'Waiting for a scan'],
    ['Route to parcel handler', 'Event matches the parcel case'],
    ['Weight accepted', 'Positive weight passes the check'],
  ],
  [
    ['Empty input', 'A while loop can skip its body'],
    ['Prompt once', 'A do loop reaches the scanner before testing'],
    ['Print three labels', 'A counted loop issues each label once'],
  ],
  [
    ['Manifest loaded', 'Three parcels weigh 2, 4 and 8 kg'],
    ['Read each parcel', 'The scale reports the next weight'],
    ['Shelf total', '2 + 4 + 8 = 14 kg'],
  ],
  [
    ['Scan 2, skip −1', 'A negative reading is ignored'],
    ['Scan 4, stop at 0', 'The end marker closes the batch'],
    ['Leave 8 unread', 'The accepted weight stays at 6 kg'],
  ],
];
function parcel(concept, step, t, use) {
  const stage = parcelScenes[concept][step];
  const scan = (concept !== 1 || step > 0) && (step < 2 || concept === 1);
  const y = 207 + t * 26;
  const weights = [
    ['SCAN', 'PARCEL', '4 kg'],
    ['IDLE', 'READY', String(Math.min(3, 1 + Math.floor(t * 3))) + ' / 3'],
    ['3 items', [2, 4, 8][Math.min(2, Math.floor(t * 3))] + ' kg', '14 kg'],
    ['2 kg', '6 kg', '6 kg'],
  ];
  const beam = scan
    ? `<path d="M331 99 L283 ${y} L364 ${y} Z" fill="#ff4141" opacity=".18"/><path d="M284 ${y} h76" stroke="#ff6e6b" stroke-width="3"/>`
    : '';
  return (
    use('parcel-station') +
    beam +
    rect(15, 16, 114, 44, '#102526', 'rx="7" opacity=".94"') +
    text(72, 46, weights[concept][step], 23, '#99f8d3', 'middle') +
    label(...stage)
  );
}

function printer(concept, step, t, use) {
  const priority = concept === 2;
  const title = priority
    ? ['Three jobs arrive', 'Dispatch priority 7', 'Dispatch priority 4']
    : ['Two files arrive', 'Print the report', 'Print the photo'];
  const detail = priority
    ? [
        'Urgencies 2, 7 and 4 enter the spooler',
        'The highest priority leaves first',
        'Priority 4 now leads the waiting jobs',
      ]
    : [
        'Report arrives before Photo',
        'The report was first in line',
        'Removing the report makes Photo the oldest job',
      ];
  const job = priority ? (step === 1 ? 'Urgent · 7' : 'Normal · 4') : step === 1 ? 'REPORT' : 'PHOTO';
  const length = step === 0 ? 0 : 18 + Math.round(t * 78);
  const page = length
    ? `<svg x="185" y="231" width="290" height="${length}" viewBox="0 0 290 ${length}" overflow="hidden">
    <rect width="290" height="112" fill="#e7e8e4"/><path d="M0 0h290" stroke="#667078" stroke-width="5"/>
    ${text(16, 28, job, 17, '#283e4e')}${step === 2 && !priority ? '<circle cx="213" cy="60" r="24" fill="#86a6bd"/><path d="M187 66q22-24 47-9" fill="none" stroke="#f1f3ed" stroke-width="5"/>' : Array.from({ length: 5 }, (_, i) => rect(17, 39 + i * 9, 230 - i * 15, 3, '#8595a1')).join('')}</svg>`
    : '';
  return use('office-printer') + page + label(title[step], detail[step]);
}

function photo(topic, concept, step, t, use) {
  const inset = (x, y, w, h) =>
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 660 372" preserveAspectRatio="xMidYMid slice">${use('earthrise')}</svg>`;
  const monitor = rect(0, 0, 660, 372, '#0b101a') + rect(13, 12, 634, 348, '#243245', 'rx="12"');
  let image = '',
    caption = '',
    detail = '';
  if (topic === 'threads' && concept === 0) {
    const f = threadFrames[step],
      base = [10, 20, 30, 40];
    image = inset(26, 30, 608, 292);
    f.pixels.forEach((v, i) => {
      const progress = f.writes.includes(i) && t < 0.5 ? 0 : 1;
      const delta = ((v - base[i]) / 255) * progress;
      image +=
        rect(26 + i * 152, 30, 152, 292, 'white', `opacity="${delta}"`) +
        text(102 + i * 152, 346, `[${i}]  ${base[i] + (v - base[i]) * progress}`, 17, '#c7e0ed', 'middle');
    });
    caption = [
      'Open one shared image',
      'Start worker A',
      'Start worker B',
      'Two workers brighten pixels',
      'Wait for worker A',
      'Wait for worker B',
      'Display the result',
    ][step];
    detail = 'One photo band per sample · brightness values shown beneath the photo';
  } else if (topic === 'threads') {
    image = inset(26, 30, 608, 292);
    const tiles = step === 0 ? Math.ceil(t * 3) : step === 1 ? 3 + Math.floor(t * 2) : 4;
    for (let i = 0; i < 8; i++) {
      const x = 26 + (i % 4) * 152,
        y = 30 + Math.floor(i / 4) * 146;
      if (i >= tiles) image += rect(x, y, 152, 146, '#101c2d', 'opacity=".76"');
      image += rect(x, y, 152, 146, 'none', 'stroke="#71879a" stroke-width="1"');
    }
    caption = ['Start exporting tiles', 'Request cancellation', 'Worker stops at the checkpoint'][step];
    detail = `${tiles} of 8 tiles exported · the current tile can finish before stopping`;
  } else if (topic === 'lambdas') {
    image = inset(26, 30, 608, 292);
    const edge = step === 2 ? 26 + 608 * t : 26;
    image +=
      rect(26, 30, edge - 26, 292, 'white', 'opacity=".18"') +
      `<path d="M${edge} 30v292" stroke="#baf5dc" stroke-width="3"/>`;
    const gain = step === 0 ? 1 + Math.round(t * 2) : 3;
    image +=
      text(35, 347, 'Gain', 15) +
      rect(98, 336, 195, 4, '#557689') +
      `<circle cx="${98 + gain * 54}" cy="338" r="7" fill="#8ce9c7"/>`;
    caption = ['Set the brightness slider', 'Capture the setting', 'Apply the saved filter'][step];
    detail = [
      'Choose gain 3 for the next edit',
      'The closure owns its copy of the factor',
      'Sample value 4 becomes 12 · split photo illustrates the filter',
    ][step];
  } else if (topic === 'memory-layout') {
    image =
      step < 2
        ? inset(26, 30, 608, 292)
        : rect(26, 30, 608, 292, '#151d28') + text(330, 186, 'Document closed', 22, '#b4c7d8', 'middle');
    caption = ['Load pixels in a helper', 'Return the photo to the document', 'Release the last owner'][step];
    detail = [
      'The document needs pixels after loading finishes',
      'The new owner keeps the same allocation alive',
      'Closing the document releases its pixel storage',
    ][step];
  } else {
    const two = step === 1;
    const count = step === 2 ? 0 : two ? 2 : 1;
    image = rect(26, 30, 608, 292, '#152131');
    if (count) image += inset(36, 71, 282, 205);
    if (two) image += inset(345, 71, 278, 205);
    if (!count) image += text(330, 180, 'Image released', 24, '#b7c9d6', 'middle');
    caption = ['Open a thumbnail', 'Open a second view', 'Close the two views'][step];
    detail = `${count} strong owner${count === 1 ? '' : 's'} · both views refer to one image allocation`;
  }
  return monitor + image + label(caption, detail);
}

function routeMap(step, t) {
  const stops = [
    [78, 180, 'A'],
    [278, 89, 'B'],
    [280, 278, 'C'],
    [542, 175, 'D'],
  ];
  let map = rect(0, 0, 660, 372, '#e0ddc9');
  // Street blocks, a river and two bus lines establish the geography.
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 9; col++) {
      const x = col * 85 - 25 + (row % 2) * 17,
        y = row * 70 - 22;
      map += rect(
        x,
        y,
        71,
        53,
        (row + col) % 4 === 0 ? '#a4be94' : '#cbcab8',
        'rx="5" stroke="#f3eedb" stroke-width="4"',
      );
    }
  map += '<path d="M425 -10 Q340 96 410 182 T395 402" fill="none" stroke="#8ab9cc" stroke-width="52"/>';
  const edge = (i, j) => `M${stops[i][0]} ${stops[i][1]} L${stops[j][0]} ${stops[j][1]}`;
  for (const [i, j] of [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
  ])
    map += `<path d="${edge(i, j)}" stroke="#526d73" stroke-width="9" fill="none"/><path d="${edge(i, j)}" stroke="#f9f3dd" stroke-width="4" fill="none"/>`;
  if (step > 0)
    for (const [a, b] of step === 1
      ? [
          [0, 1],
          [0, 2],
        ]
      : [[1, 3]]) {
      const x = stops[a][0] + t * (stops[b][0] - stops[a][0]),
        y = stops[a][1] + t * (stops[b][1] - stops[a][1]);
      map += `<path d="M${stops[a][0]} ${stops[a][1]}L${x} ${y}" stroke="#087b70" stroke-width="6"/><circle cx="${x}" cy="${y}" r="9" fill="#087b70"/>`;
    }
  stops.forEach(([x, y, name], i) => {
    map +=
      `<circle cx="${x}" cy="${y}" r="21" fill="${i === 0 || step === 2 || (step === 1 && i !== 3) ? '#176959' : '#4b5c69'}" stroke="white" stroke-width="4"/>` +
      text(x, y + 6, name, 20, 'white', 'middle');
  });
  return (
    map +
    label(
      ['Depart from A', 'Discover B and C', 'Discover D'][step],
      ['Frontier: A · distance 0', 'Both neighbors take one hop', 'D is two hops away via B or C'][step],
    )
  );
}

export function hasFilm(id, concept) {
  return (
    id === 'control-flow' ||
    (id === 'adapters' && concept > 0) ||
    (id === 'threads' && concept < 2) ||
    (id === 'lambdas' && concept === 0) ||
    (id === 'smart-pointers' && concept === 1) ||
    (id === 'memory-layout' && concept === 2) ||
    (id === 'interview-algorithms' && concept === 1)
  );
}

export function filmSvg(
  id,
  concept,
  scene,
  { step, animate = false, prefix = 'film', asset = (name) => './assets/' + name + '.webp' } = {},
) {
  const image =
    id === 'control-flow'
      ? 'parcel-station'
      : id === 'adapters'
        ? 'office-printer'
        : id === 'interview-algorithms'
          ? null
          : 'earthrise';
  const use = (name) => `<use xlink:href="#${prefix}-${name}"/>`;
  const draw = (n, t) =>
    id === 'control-flow'
      ? parcel(concept, n, t, use)
      : id === 'adapters'
        ? printer(concept, n, t, use)
        : id === 'interview-algorithms'
          ? routeMap(n, t)
          : photo(id, concept, n, t, use);
  const steps = step === undefined ? scene.steps.map((_, i) => i) : [step];
  const frames = steps.flatMap((n) =>
    (animate ? [0, 0.25, 0.5, 0.75, 1] : [1]).map((t) => ({ n, t, ms: t === 1 ? 1500 : 225 })),
  );
  const duration = frames.reduce((sum, f) => sum + f.ms, 0);
  let elapsed = 0,
    css = '';
  const groups = frames
    .map(({ n, t, ms }, i) => {
      const start = (100 * elapsed) / duration;
      elapsed += ms;
      const end = (100 * elapsed) / duration;
      const animation = prefix + '-frame-' + i;
      if (animate)
        css += `@keyframes ${animation}{${i ? '0%{opacity:0}' : ''}${start}%{opacity:1}${i === frames.length - 1 ? '' : end + '%{opacity:0}'}100%{opacity:${i === frames.length - 1 ? 1 : 0}}}.${animation}{animation:${animation} ${duration}ms steps(1,end) ${step === undefined ? 'infinite' : '1 forwards'}}`;
      return `<g class="${animation}" opacity="${i === 0 ? 1 : 0}" data-duration="${ms}">${draw(n, t)}</g>`;
    })
    .join('');
  return `<svg class="operation-film" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 660 434" font-family="system-ui,sans-serif" role="img" aria-label="${escape(scene.title)}">
    <title>${escape(scene.title)}</title><desc>${escape(scene.steps.map((s) => s[2]).join(' '))}</desc>
    <style>${css}@media(prefers-reduced-motion:reduce){g[data-duration]{animation:none!important}}</style>
    <defs>${image ? `<image id="${prefix}-${image}" xlink:href="${asset(image)}" width="660" height="372" preserveAspectRatio="xMidYMid slice"/>` : ''}</defs>${groups}</svg>`;
}

// These replays use named observations from the executed program. A program
// that removes the observation still has its ordinary console replay.
export function recordedIllustration(program, state, event) {
  if (program === 'threads--2') {
    const total = Number(state.watches.get('Total tiles')?.value);
    const complete = Number(state.watches.get('Tiles exported')?.value ?? 0);
    if (!Number.isSafeInteger(total) || total < 1 || !Number.isSafeInteger(complete)) return '';
    const filled = Math.max(0, Math.min(1, complete / total));
    return `<figure class="recorded-film export-replay"><img src="./assets/earthrise.webp" alt="Photo export progress">
      <div class="export-progress-mask" style="width:${(1 - filled) * 100}%"></div>
      <figcaption>${complete} of ${total} tiles exported</figcaption></figure>`;
  }
  const printing = program === 'adapters--2';
  const dispatch = program === 'adapters--3';
  const weighing = program === 'control-flow--3';
  if (!printing && !dispatch && !weighing) return '';
  const name = printing ? 'Printing' : dispatch ? 'Dispatch priority' : 'Weighed parcel';
  const observation = state.watches.get(name);
  if (!observation || Array.isArray(observation.value)) return '';
  const value = String(observation.value);
  const active = event[0] === 'watch' && event[1] === name;
  return `<figure class="recorded-film ${weighing ? 'scale-replay' : 'printer-replay'} ${active ? 'event-changed' : ''}">
    <img src="./assets/${weighing ? 'parcel-station' : 'office-printer'}.webp" alt="${weighing ? 'Parcel on the scanner' : 'Printer output tray'}">
    ${
      weighing
        ? `<div class="recorded-scale">${escape(value)} kg</div><span class="recorded-laser"></span>`
        : `<div class="recorded-sheet"><b>${escape(value)}</b><i></i><i></i><i></i></div>`
    }
    <figcaption>${escape(name)} · ${escape(value)}</figcaption></figure>`;
}
