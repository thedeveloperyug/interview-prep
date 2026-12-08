import { tradingGraphic } from './trading/graphics.mjs';
import { recordedIllustration } from './scene-films.mjs';
import { escape, icon } from './ui.mjs';

const colors = ['#f3bc78', '#8bbdff', '#bd9cf3', '#79dec8', '#efa0bd'];
const colorFor = (id) => colors[(id - 1) % colors.length] || colors[0];
const finite = Number.isSafeInteger;
const short = (value) => String(value).slice(0, 400);

function traceRecord(line) {
  if (!line.startsWith('@study ')) return;
  let a;
  try {
    a = JSON.parse(line.slice(7));
  } catch {
    return;
  }
  if (!Array.isArray(a)) return;
  const [type, name, value, extra] = a;
  if (type === 'watch' && typeof name === 'string' && typeof value === 'string')
    return [type, short(name), short(value)];
  if (
    type === 'cells' &&
    typeof name === 'string' &&
    Array.isArray(value) &&
    value.every((v) => typeof v === 'string') &&
    finite(extra)
  )
    return [type, short(name), value.slice(0, 32).map(short), extra];
  if (type === 'visit' && typeof name === 'string' && finite(value) && typeof extra === 'string')
    return [type, short(name), value, short(extra)];
  if (
    type === 'start' &&
    finite(name) &&
    name > 0 &&
    typeof value === 'string' &&
    a.slice(3, 5).every(finite) &&
    a.length === 5
  )
    return [type, name, short(value), a[3], a[4]];
  if (
    ['finish', 'outside', 'write'].includes(type) &&
    a.length === { finish: 2, outside: 3, write: 5 }[type] &&
    a.slice(1).every(finite)
  )
    return a;
  if (type === 'limit') return a;
}

export function readRun(result) {
  const records = [],
    errors = [];
  for (const line of result.stderr) {
    const record = traceRecord(line);
    if (record) records.push(record);
    else errors.push(line);
  }
  if (result.executed && !records.length) {
    for (const line of result.stdout.slice(0, 80)) records.push(['output', short(line)]);
    if (result.stdout.length > 80) records.push(['limit']);
  }
  if (result.executed) records.push(['exit', result.code]);
  return { records, output: [...result.diagnostics, ...result.stdout, ...errors].join('\n') };
}

function stateAt(records, index) {
  const state = {
    workers: new Map(),
    pixels: [],
    base: [],
    owners: [],
    watches: new Map(),
    printed: [],
    photo: false,
  };
  for (const [type, key, a, b, c] of records.slice(0, index + 1)) {
    if (type === 'cells' && key === 'Image opened') {
      state.photo = true;
      state.base = a.map(Number);
      state.pixels = [...state.base];
      state.total = b;
      state.workers.clear();
      state.owners = [];
    } else if (type === 'cells' && state.photo && key === 'Image read') state.pixels = a.map(Number);
    else if (type === 'cells' || type === 'watch') state.watches.set(key, { value: a, count: b });
    else if (type === 'visit') {
      const row = state.watches.get(key);
      if (Array.isArray(row?.value) && a >= 0 && a < row.value.length) {
        row.value = [...row.value];
        row.value[a] = b;
        row.index = a;
      } else state.watches.set(key, { value: `[${a}] → ${b}` });
    } else if (type === 'start') state.workers.set(key, { name: a, first: b, last: c, finished: false });
    else if (type === 'finish' && state.workers.has(key)) state.workers.get(key).finished = true;
    else if (type === 'write' && a >= 0 && a < state.pixels.length) {
      state.pixels[a] = c;
      state.owners[a] = key;
    } else if (type === 'output') state.printed.push(key);
  }
  return state;
}

function narration(event, state) {
  const [type, key, a, b, c] = event;
  const worker = state.workers.get(key)?.name || String(key);
  if (type === 'start')
    return [
      `Worker ${worker} enters its function`,
      `Its local range starts at ${b} and stops before ${c}. It can reach the same photo as the other workers.`,
    ];
  if (type === 'finish')
    return [
      `Worker ${worker} leaves its job`,
      'Its local job object leaves scope. The shared image continues to exist.',
    ];
  if (type === 'write')
    return [
      `Worker ${worker} writes pixel ${a}`,
      `The filter reads ${b} and stores ${c} at index ${a}. Follow the highlighted arrow to that pixel.`,
    ];
  if (type === 'outside')
    return [
      `Pixel ${a} is outside the image`,
      `Worker ${worker} requested this index. The photo helper skipped the write.`,
    ];
  if (type === 'cells' && key === 'Image opened')
    return ['Open the image', `One buffer holds ${b} brightness values. Index 0 is the first pixel.`];
  if (type === 'cells' && state.photo && key === 'Image read')
    return [
      'Read the image',
      'The snapshot contains the values in the shared buffer at this point in your program.',
    ];
  if (type === 'cells') return [key, `Your program recorded ${b} elements. Each box shows its index and value.`];
  if (type === 'visit') return [`Read ${key}[${a}]`, `The loop visits index ${a} and reads ${b}.`];
  if (type === 'watch') return [key, `Your program recorded the value ${a} here.`];
  if (type === 'output') return ['Write to the console', key || '(blank line)'];
  if (type === 'limit')
    return ['Replay limit reached', 'The program continued. The console contains its available output.'];
  return ['Program finished', `The process returned exit code ${key}.`];
}

function pixelGraph(state, event) {
  const workers = [...state.workers.entries()];
  const pixels = state.pixels;
  const cols = Math.min(8, Math.max(1, pixels.length));
  const width = 600,
    workerRows = Math.ceil(Math.max(1, workers.length) / 3);
  const memoryTop = 91 + workerRows * 55,
    height = memoryTop + Math.ceil(pixels.length / cols) * 48 + 7;
  const wx = (i) => 300 + ((i % 3) - (Math.min(3, workers.length - 3 * Math.floor(i / 3)) - 1) / 2) * 164;
  const wy = (i) => 63 + Math.floor(i / 3) * 55;
  const px = (i) => 30 + (((i % cols) + 0.5) * 540) / cols;
  const py = (i) => memoryTop + Math.floor(i / cols) * 48 + 17;
  let edges = '',
    boxes = '';
  const connector = (x, y, tx, ty, color, active = false) => {
    const mid = (y + ty) / 2;
    const path = `M${x} ${y} C${x} ${mid} ${tx} ${mid} ${tx} ${ty - 3}`;
    return (
      `<path d="${path}" stroke="${color}" stroke-width="${active ? 3 : 1.6}" fill="none"/><path fill="${color}" d="M${tx - 4} ${ty - 7} l4 6 4 -6z"/>` +
      (active
        ? `<path class="flow-pulse" d="${path}" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 16" fill="none"/>`
        : '')
    );
  };
  workers.forEach(([id, w], i) => {
    const x = wx(i),
      y = wy(i),
      color = colorFor(id);
    edges += connector(300, 31, x, y - 14, '#617b99', event[0] === 'start' && event[1] === id);
    boxes += `<g><title>${escape(w.name)} · range [${w.first}, ${w.last})</title><rect x="${x - 71}" y="${y - 14}" width="142" height="39" rx="10" fill="#1a293a" stroke="${color}"/>
      <text x="${x}" y="${y + 2}" fill="${color}">Worker ${escape(w.name.slice(0, 10))}</text><text class="graph-small" x="${x}" y="${y + 17}">${w.finished ? 'Done' : 'Local'} [${w.first}, ${w.last})</text></g>`;
    state.owners.forEach((owner, p) => {
      if (owner === id)
        edges += connector(x, y + 25, px(p), py(p) - 15, color, event[0] === 'write' && event[2] === p);
    });
  });
  pixels.forEach((v, i) => {
    const x = px(i),
      y = py(i),
      color = state.owners[i] ? colorFor(state.owners[i]) : '#506782';
    const cellWidth = Math.min(84, 520 / cols),
      active = event[0] === 'write' && event[2] === i;
    boxes += `<g data-run-pixel="${i}"><rect x="${x - cellWidth / 2}" y="${y - 15}" width="${cellWidth}" height="36" rx="7" stroke="${color}" stroke-width="${active ? 3 : 1.5}" fill="#142436"/>
      <text x="${x}" y="${y + 2}" fill="#e7f2ff">${escape(v)}</text><text class="graph-small" x="${x}" y="${y + 15}">pixel ${i}</text></g>`;
  });
  return `<p class="runtime-legend">One process · each worker has its own range · all workers share the pixels</p><svg class="pixel-graph" viewBox="0 0 ${width} ${height}" role="img" aria-label="Main, worker ranges and their most recent writes to shared pixels">
    ${edges}<rect x="230" y="3" width="140" height="28" rx="14" fill="#214640" stroke="#8be9ce"/><text x="300" y="22" fill="#acffe5">Main thread</text>${boxes}</svg>`;
}

let originalPhoto;
function paintPhoto(canvas, state) {
  originalPhoto ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const source = document.createElement('canvas');
      source.width = 600;
      source.height = 220;
      const ctx = source.getContext('2d');
      ctx.drawImage(img, 0, 0, 600, 220);
      resolve(ctx.getImageData(0, 0, 600, 220));
    };
    img.onerror = () => resolve(null);
    img.src = new URL('../assets/earthrise.webp', import.meta.url);
  });
  originalPhoto.then((original) => {
    if (!original || !canvas.isConnected) return;
    const bitmap = new ImageData(new Uint8ClampedArray(original.data), original.width, original.height);
    for (let x = 0; x < bitmap.width; x++) {
      const i = Math.floor((x * state.total) / bitmap.width);
      const delta = state.pixels[i] - state.base[i] || 0;
      for (let p = x * 4; p < bitmap.data.length; p += bitmap.width * 4) {
        bitmap.data[p] += delta;
        bitmap.data[p + 1] += delta;
        bitmap.data[p + 2] += delta;
      }
    }
    canvas.getContext('2d').putImageData(bitmap, 0, 0);
  });
}

function watchGraph(state, event) {
  const rows = [...state.watches.entries()].map(
    ([name, { value, count, index }]) =>
      `<div class="observed-row ${event[1] === name ? 'current-observation' : ''}"><strong>${escape(name)}</strong><span aria-hidden="true">→</span><div class="observed-values">${
        Array.isArray(value)
          ? value
              .map(
                (v, i) =>
                  `<span class="${i === index ? 'visited-cell' : ''}"><small>[${i}]</small>${escape(v)}</span>`,
              )
              .join('') + (count > value.length ? `<small>Showing ${value.length} of ${count}</small>` : '')
          : `<span>${escape(value)}</span>`
      }</div></div>`,
  );
  if (state.printed.length)
    rows.push(
      `<div class="observed-row"><strong>stdout</strong><span aria-hidden="true">→</span><code>${escape(state.printed.at(-1) || '(blank line)')}</code></div>`,
    );
  if (!rows.length)
    rows.push(
      `<div class="observed-row"><strong>main()</strong><span aria-hidden="true">→</span><code>exit ${escape(event[1])}</code></div>`,
    );
  return rows.join('');
}

export function mountReplay(host, records, programId) {
  let frame = 0,
    timer;
  host.innerHTML = `<div class="replay-frame"></div><div class="replay-controls">
    <button class="button replay-play" type="button" aria-label="Play run replay">${icon('play', 14)} Play</button>
    <button type="button" class="icon-button replay-back" aria-label="Previous run event">${icon('left', 15)}</button>
    <input type="range" class="replay-range" min="0" max="${records.length - 1}" value="0" aria-label="Run event">
    <button type="button" class="icon-button replay-next" aria-label="Next run event">${icon('arrow', 15)}</button>
    <span class="replay-count"></span></div>`;
  const view = host.querySelector('.replay-frame'),
    play = host.querySelector('.replay-play'),
    range = host.querySelector('input');
  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.innerHTML = icon('play', 14) + ' Play';
    play.setAttribute('aria-label', 'Play run replay');
  }
  function draw() {
    const event = records[frame],
      state = stateAt(records, frame),
      [title, copy] = narration(event, state);
    view.innerHTML =
      (state.photo
        ? pixelGraph(state, event) +
          (state.total > 32 ? '<small>First 32 pixel values shown.</small>' : '') +
          `<figure class="photo-preview"><canvas width="600" height="220" role="img" aria-label="Photo preview with the recorded brightness change applied to each band"></canvas>
      <figcaption>Each pixel’s change brightens one band of this photo. <a href="https://images.nasa.gov/details/as08-14-2383" target="_blank" rel="noreferrer">Earthrise · NASA</a></figcaption></figure>`
        : tradingGraphic(programId,state.printed) + recordedIllustration(programId,state,event) + watchGraph(state, event)) +
      `<div class="replay-caption" aria-live="off"><strong>${escape(title)}</strong><p>${escape(copy)}</p></div>`;
    if (state.photo) paintPhoto(view.querySelector('canvas'), state);
    range.value = frame;
    host.querySelector('.replay-back').disabled = frame === 0;
    host.querySelector('.replay-next').disabled = frame === records.length - 1;
    host.querySelector('.replay-count').textContent = `${frame + 1} / ${records.length}`;
  }
  function seek(n) {
    stop();
    frame = n;
    draw();
  }
  host.querySelector('.replay-back').onclick = () => seek(frame - 1);
  host.querySelector('.replay-next').onclick = () => seek(frame + 1);
  range.oninput = () => seek(Number(range.value));
  function start() {
    if (timer) {
      stop();
      return;
    }
    if (frame === records.length - 1) {
      frame = 0;
      draw();
    }
    if (records.length < 2) return;
    play.innerHTML = icon('pause', 14) + ' Pause';
    play.setAttribute('aria-label', 'Pause run replay');
    timer = setInterval(() => {
      frame++;
      draw();
      if (frame === records.length - 1) stop();
    }, 1800);
  }
  play.onclick = start;
  draw();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  return stop;
}
