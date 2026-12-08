import { escape, icon } from '../ui.mjs';
import { applications, coreAreas, labHref, sourceFile } from './catalog.mjs';
import { tradingGraphic } from './graphics.mjs';

// Each row follows one concrete value through the core-area example.
const illustrations = {
  lifetime: [
    ['Backing storage', '512 bytes'],
    ['Arena lends space', '8 tick slots'],
    ['Scope ends', 'destroy → reset'],
  ],
  'dispatch-types': [
    ['Venue', 'Live + Logged'],
    ['Virtual base', 'one Feed'],
    ['Virtual call', '103 ticks'],
  ],
  mpmc: [
    ['Writers enqueue', '7, 11 · 13, 17'],
    ['Atomic word', 'items + head + count'],
    ['Readers drain', 'combined sum 48'],
  ],
  'move-feed': [
    ['Named packet', 'XYZ'],
    ['Forward lvalue', 'borrow XYZ'],
    ['Forward xvalue', 'take XYZ'],
  ],
  'compile-dispatch': [
    ['Input quote', '180 ticks'],
    ['Whole ticks', 'limit 100 · reject'],
    ['Half ticks', 'limit 200 · accept'],
  ],
  locality: [
    ['Short symbol', 'ABC'],
    ['Append text', '128 more bytes'],
    ['Observe allocator', 'count new requests'],
  ],
  'checked-wire': [
    ['IEEE binary32', '1.5'],
    ['Copy its bits', '0x3fc00000'],
    ['Read back', '1.5'],
  ],
  'modern-packet': [
    ['Borrow bytes', 'A B C , 4'],
    ['Split into fields', 'ABC and 4'],
    ['Update total', '0 → 4'],
  ],
};
const inPractice = {
  lifetime: 'order-book',
  'dispatch-types': 'event-dispatch',
  mpmc: 'tick-ring',
  'move-feed': 'tick-ring',
  'compile-dispatch': 'event-dispatch',
  locality: 'order-book',
  'checked-wire': 'risk-gate',
  'modern-packet': 'tick-ring',
};
function pathDiagram(stages) {
  return `<ol class="trade-path">${stages
    .map(([label, value]) => `<li><small>${escape(label)}</small><strong>${escape(value)}</strong></li>`)
    .join('')}</ol>`;
}

export function applicationsPage() {
  return `<div class="page trading-page"><header class="page-heading"><div><div class="eyebrow">C++ SYSTEMS DESIGN</div>
    <h1>C++ Example Applications</h1><p>Follow a price update through a single-machine trading engine. Read the design, edit the C++, and replay what your program did.</p></div></header>
    <section class="engine-map"><h2>From a packet to an order</h2>
    <ol>${[
      ['Network card', 'latency-budget'],
      ['Decode & queue', 'tick-ring'],
      ['Notify strategies', 'event-dispatch'],
      ['Check an order', 'risk-gate'],
    ]
      .map(([label, id]) => `<li><a href="#/cpp/applications/${id}">${escape(label)}</a></li>`)
      .join('')}</ol>
    <p>A venue matches accepted orders in its book. A trading firm can also maintain a local book from the market feed. The order-book lab lets you play the venue’s matching rules.</p></section>
    <section><h2>Trading applications</h2><div class="trade-cards">${applications
      .map(
        (app) =>
          `<a class="trade-card" href="${labHref(app)}"><div class="card-art" aria-hidden="true">${tradingGraphic(app.id, app.frames[app.id === 'risk-gate' ? 1 : 0][1])}</div>
      <div class="trade-card-copy"><h3>${escape(app.title)} ${icon('arrow', 17)}</h3><p>${escape(app.blurb)}</p></div></a>`,
      )
      .join('')}</div></section>
    <section><h2>Eight core C++ interview areas</h2><p>Start with one language feature, then see where the engine uses it.</p><div class="trade-areas">${coreAreas
      .map(
        (area) =>
          `<a href="${labHref(area)}">${icon(area.icon, 20)}<div><strong>${escape(area.title)}</strong><small>${escape(area.blurb)}</small></div>${icon('onward', 15)}</a>`,
      )
      .join('')}</div></section></div>`;
}

export function tradingLabPage(lab) {
  const app = applications.find((a) => a.id === inPractice[lab.id]);
  return `<div class="page trading-page trade-detail"><a class="back-track inline-back" href="#/cpp/applications">${icon('left', 16)} C++ Example Applications</a>
    <header class="page-heading"><div><div class="eyebrow">${app ? 'C++ INTERVIEW AREA' : 'TRADING APPLICATION'}</div><h1>${escape(lab.title)}</h1><p>${escape(lab.problem)}</p></div></header>
    <nav class="jump-links"><a href="#example" data-anchor="example">${icon('code', 15)} Edit &amp; run C++</a><a href="./${sourceFile(lab)}" download>${icon('book', 15)} Download source</a></nav>
    ${
      lab.frames
        ? `<section class="trade-walk" aria-label="Worked example"><div class="trade-walk-head"><h2>Follow one example</h2><span class="walk-count"></span></div>
      <div class="walk-picture"></div><p class="walk-caption" aria-live="polite"></p><div class="walk-actions"><button class="button walk-prev" aria-label="Previous example step">←</button>
      <button class="button walk-play">Play steps</button><button class="button walk-next" aria-label="Next example step">→</button></div></section>`
        : `<section class="trade-walk"><h2>Inside the example</h2>${pathDiagram(illustrations[lab.id])}</section>`
    }
    <section class="trade-reading"><h2>${lab.frames ? 'How the application works' : 'How the C++ works'}</h2>${lab.parts
      .map(([title, copy]) => `<article><h3>${escape(title)}</h3><p>${escape(copy)}</p></article>`)
      .join('')}</section>
    <div id="trade-playground" aria-live="off"><p role="status">Loading C++ source…</p></div>
    <section class="trade-related"><h2>Explore further</h2><div class="interview-drills">${app ? `<a href="${labHref(app)}">${icon('flask', 16)} ${escape(app.title)}</a>` : ''}
      ${lab.links.map(([label, path]) => `<a href="#/cpp/lesson/${path}/code">${icon('code', 14)} ${escape(label)}</a>`).join('')}
      <a href="#/cpp/interview/trading-${lab.id}">${icon('help', 15)} Practice the interview question</a></div>
      ${lab.references ? `<p class="trade-sources">Sources · ${lab.references.map(([label, url]) => `<a href="${url}">${escape(label)}</a>`).join(' · ')}</p>` : ''}</section></div>`;
}

export function mountTradingWalk(host, lab) {
  if (!lab.frames) return;
  let index = 0,
    timer;
  const play = host.querySelector('.walk-play'),
    before = host.querySelector('.walk-prev'),
    after = host.querySelector('.walk-next');
  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = 'Play steps';
  }
  function draw() {
    const [caption, lines] = lab.frames[index];
    host.querySelector('.walk-picture').innerHTML = tradingGraphic(lab.id, lines);
    host.querySelector('.walk-caption').textContent = caption;
    host.querySelector('.walk-count').textContent = `Step ${index + 1} of ${lab.frames.length}`;
    before.disabled = index === 0;
    after.disabled = index === lab.frames.length - 1;
    if (after.disabled) stop();
  }
  before.onclick = () => {
    stop();
    index--;
    draw();
  };
  after.onclick = () => {
    stop();
    index++;
    draw();
  };
  play.onclick = () => {
    if (timer) return stop();
    if (after.disabled) {
      index = 0;
      draw();
    }
    play.textContent = 'Pause';
    timer = setInterval(() => {
      index++;
      draw();
    }, 2600);
  };
  draw();
  return { destroy: stop };
}
