import { corePractice } from './core-practice.mjs';
import { escape, icon } from '../ui.mjs';
import { applications, coreAreas, labHref, sourceFile } from './catalog.mjs';
import { fieldNotes } from './field-notes.mjs';
import { storyArt, storyFrames } from './story-art.mjs';
import { architectureNotes } from './architecture.mjs';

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
  return `<div class="page trading-page"><header class="trading-cover"><div class="cover-copy"><div class="eyebrow">C++ SYSTEMS DESIGN</div>
    <h1>C++ Example Applications</h1><p>Two sellers offer shares at the same price. A buyer asks for five. Who gets paid first, and how does the computer decide?</p>
    <a class="button primary" href="${labHref(applications[0])}">Start with the order book ${icon('arrow', 16)}</a></div>
    <div class="cover-art" aria-hidden="true">${storyArt('order-book', 0, { compact: true })}</div></header>
    <section class="trade-library"><h2>Trading applications</h2><div class="trade-cards">${applications
      .map(
        (app) =>
          `<a class="trade-card" href="${labHref(app)}"><div class="card-art" aria-hidden="true">${storyArt(app.id, 1, { compact: true })}</div>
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

function workedStory(lab) {
  const scenario = fieldNotes[lab.id].scenario;
  return `<section class="lab-story" id="worked-story"><div class="story-intro-copy">
    <div class="eyebrow">REAL-WORLD EXAMPLE</div><h2>${escape(scenario.title)}</h2>
    <p>${escape(scenario.story)}</p><p class="story-bridge">${escape(scenario.bridge)}</p></div>
    <div class="trade-walk" aria-label="Illustrated starter example"><div class="trade-walk-head"><h3 class="walk-title"></h3><span class="walk-count"></span></div>
      <div class="walk-picture"></div><p class="walk-caption" aria-live="polite"></p>
      <div class="walk-actions"><button type="button" class="button walk-prev" aria-label="Previous example step">←</button><button type="button" class="button walk-play">Play story</button>
      <button type="button" class="button walk-next" aria-label="Next example step">→</button></div></div></section>`;
}

function architecture(lab) {
  const { title, description, components, takeaway } = architectureNotes[lab.id];
  const file = './assets/trading-architecture/' + lab.id + '.svg';
  return `<section class="lab-architecture" id="architecture"><div class="eyebrow">ARCHITECTURE</div><h2>${escape(title)}</h2><p>${escape(description)}</p>
    <figure class="architecture-figure"><a href="${file}" target="_blank" rel="noopener" aria-label="Open full-size architecture diagram"><img src="${file}" loading="lazy" alt="${escape(title)}"></a>
    <figcaption><span>${escape(takeaway)}</span><a href="${file}" target="_blank" rel="noopener">Full-size SVG ${icon('external', 13)}</a></figcaption></figure>
    <dl class="component-key">${components.map(([name, job]) => `<div><dt>${escape(name)}</dt><dd>${escape(job)}</dd></div>`).join('')}</dl></section>`;
}

function practiceQuestion(lab) {
  const quiz = corePractice[lab.id];
  if (!quiz) return '';
  return `<section class="core-check" aria-labelledby="core-question"><div class="eyebrow">PRACTICE</div><h2 id="core-question">${escape(quiz.question)}</h2>
    <p>${escape(quiz.scenario)}</p><div class="core-choices">${quiz.choices
      .map(
        (choice, i) =>
          `<button type="button" class="button" data-choice="${i}" aria-pressed="false">${escape(choice.text)}</button>`,
      )
      .join('')}</div>
    <p class="core-feedback" role="status"></p></section>`;
}

function mountPractice(host, quiz) {
  const choices = host.querySelector('.core-choices');
  choices.onclick = (event) => {
    const answer = event.target.closest('button[data-choice]');
    if (!answer) return;
    for (const button of choices.children) button.setAttribute('aria-pressed', String(button === answer));
    const choice = quiz.choices[Number(answer.dataset.choice)];
    host.querySelector('.core-feedback').textContent =
      (choice.correct ? 'Correct. ' : 'Try again. ') + choice.feedback;
  };
}

export function tradingLabPage(lab) {
  const app = applications.find((a) => a.id === inPractice[lab.id]);
  const notes = fieldNotes[lab.id];
  return `<div class="page trading-page trade-detail"><a class="back-track inline-back" href="#/cpp/applications">${icon('left', 16)} C++ Example Applications</a>
    <header class="page-heading"><div><div class="eyebrow">${app ? 'C++ INTERVIEW AREA' : 'TRADING APPLICATION'}</div><h1>${escape(lab.title)}</h1><p>${escape(notes ? lab.blurb : lab.problem)}</p></div></header>
    <nav class="jump-links" aria-label="On this page">${notes ? '<a href="#worked-story" data-anchor="worked-story">Worked example</a><a href="#architecture" data-anchor="architecture">Architecture</a><a href="#read-source" data-anchor="read-source">Read the C++</a>' : ''}
      <a href="#example" data-anchor="example">${icon('code', 15)} Edit &amp; run C++</a><a href="./${sourceFile(lab)}" download>${icon('book', 15)} Download source</a></nav>
    ${notes ? workedStory(lab) + architecture(lab) : `<section class="trade-walk"><h2>Inside the example</h2>${pathDiagram(illustrations[lab.id])}</section>`}
    ${
      notes
        ? `<section class="source-reading" id="read-source"><h2>Read the C++</h2><p>Follow the starter program one decision at a time. Open a step to see the exact lines it uses.</p><div class="code-stops"></div></section>
      <section class="trade-experiment"></section>`
        : ''
    }
    ${notes ? '<details class="trade-design-notes"><summary>Design decisions and trade-offs</summary>' : ''}
    <section class="trade-reading">${notes ? '' : '<h2>How the C++ works</h2>'}${lab.parts
      .map(([title, copy]) => `<article><h3>${escape(title)}</h3><p>${escape(copy)}</p></article>`)
      .join('')}</section>${notes ? '</details>' : ''}
    ${practiceQuestion(lab)}
    <div id="trade-playground" aria-live="off"><p role="status">Loading C++ source…</p></div>
    <section class="trade-related"><h2>Explore further</h2><div class="interview-drills">${app ? `<a href="${labHref(app)}">${icon('flask', 16)} ${escape(app.title)}</a>` : ''}
      ${lab.links.map(([label, path]) => `<a href="#/cpp/lesson/${path}/code">${icon('code', 14)} ${escape(label)}</a>`).join('')}
      <a href="#/cpp/interview/trading-${lab.id}">${icon('help', 15)} Practice the interview question</a></div>
      ${lab.references ? `<p class="trade-sources">Sources · ${lab.references.map(([label, url]) => `<a href="${url}">${escape(label)}</a>`).join(' · ')}</p>` : ''}</section></div>`;
}

export function mountTradingWalk(host, lab) {
  const frames = storyFrames[lab.id];
  if (!frames) {
    if (corePractice[lab.id]) mountPractice(host, corePractice[lab.id]);
    return;
  }
  let index = 0,
    timer;
  const play = host.querySelector('.walk-play'),
    before = host.querySelector('.walk-prev'),
    after = host.querySelector('.walk-next');
  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = index === frames.length - 1 ? 'Replay story' : 'Play story';
    play.setAttribute('aria-pressed', 'false');
  }
  function draw(animate) {
    const { title, caption } = frames[index];
    host.querySelector('.walk-picture').innerHTML = storyArt(lab.id, index, { animate });
    host.querySelector('.walk-title').textContent = title;
    host.querySelector('.walk-caption').textContent = caption;
    host.querySelector('.walk-count').textContent = `Step ${index + 1} of ${frames.length}`;
    before.disabled = index === 0;
    after.disabled = index === frames.length - 1;
    if (after.disabled) stop();
  }
  function step(direction) {
    index += direction;
    stop();
    draw(true);
  }
  before.onclick = () => step(-1);
  after.onclick = () => step(1);
  play.onclick = () => {
    if (timer) {
      stop();
      draw(false);
      return;
    }
    if (after.disabled) index = 0;
    play.textContent = 'Pause';
    play.setAttribute('aria-pressed', 'true');
    draw(true);
    timer = setInterval(() => {
      index++;
      draw(true);
    }, 5500);
  };
  stop();
  draw(false);
  return { destroy: stop };
}
