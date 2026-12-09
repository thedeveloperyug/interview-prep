import { escape, icon } from './ui.mjs';
import { hasFilm, filmSvg } from './scene-films.mjs';
import { illustratedConcept } from './concept-films/index.mjs';
import terms from './concept-films/lesson-terms.mjs';
import { filmFrame } from './concept-films/render.mjs';
import { traceMarkup, mountTrace } from './concept-films/trace.mjs';
import { responsiveGraph } from './concept-graph.mjs';
import { purposes } from './stories/purposes.mjs';
import { stories } from './stories/index.mjs';
import { boards } from './stories/boards.mjs';

import { threadFrames } from './stories/photo.mjs';

// A column is an illustrative scheduling slice, not a measured duration.
const schedules = [
  [['Main'], ['Main']],
  [['Main', 'A'], ['Main', 'A']],
  [['Main', 'A', 'B'], ['Main', 'A+B']],
  [['Main', 'A', 'B'], ['Main+A', 'B']],
  [['Main', 'A', 'B'], ['Main+B', 'A+B']],
  [['Main', 'B'], ['Main+B', 'B']],
  [['Main'], ['Main']],
];

function cpuDiagram(index, cores) {
  const slices = schedules[index][cores - 1].map(slot => slot.split('+'));
  const rows = Array.from({ length: cores }, (_, core) =>
    `<div class="cpu-row"><small>Core ${core + 1}</small>${slices.map((tasks, i) => {
      const task = tasks[core] || 'Idle';
      return `<span class="cpu-slot cpu-${task}" style="--slice:${i}">${task}</span>`;
    }).join('')}</div>`).join('');
  return `<div class="cpu-diagram"><span>Possible CPU schedule <small>time →</small></span>${rows}</div>`;
}

function processDiagram(index, cores) {
  const frame = threadFrames[index];
  function lane(label, activity, stack, tone, dormant) {
    return `<div data-lane="${label}" class="thread-lane ${tone} ${dormant ? 'dormant' : ''}">
      <span class="thread-name">${icon('chip', 16)} ${label}</span>
      <strong data-piece="${label}-activity">${activity}</strong>
      <span class="stack-slot">${icon('layers', 13)} Stack · ${stack}</span>
    </div>`;
  }
  return `<div class="process-box">
    <div class="process-label">${icon('boxes', 16)} Photo editor process <small>One address space</small></div>
    <div class="code-region">${icon('code', 14)} Shared instructions <code>main() · brighten()</code></div>
    <div class="thread-lanes">
      ${lane('Main', frame.main, 'vector owner', 'main-lane', false)}
      ${frame.workers.map((name, i) => lane('Worker ' + (i ? 'B' : 'A'), name, frame.locals[i], i ? 'worker-b' : 'worker-a', name === 'Absent' || name === 'Joined' || name === 'Returned')).join('')}
    </div>
    <div class="memory-bus"><span></span>Heap · shared pixel buffer<span></span></div>
    <div class="pixel-strip">${frame.pixels.map((value, i) => `<div data-pixel="${i}" class="pixel-cell ${frame.writes.includes(i) ? 'write-flash' : ''} ${i < 2 ? 'worker-a' : 'worker-b'}"><small>[${i}]</small><b data-piece="pixel-${i}">${value}</b></div>`).join('')}</div>
    <div class="range-legend"><span>Worker A · indices 0–1</span><span>Worker B · indices 2–3</span></div>
    ${cpuDiagram(index, cores)}
  </div>`;
}

const gifScenes = {
  arrays: [0, 'array'], 'memory-layout': [1, 'memory'], threads: [0, 'threads'],
  sequences: [0, 'vector'], 'data-races': [1, 'mutex'],
};

function arrayDiagram(index) {
  const values = [12, 24, 36, 48];
  const cursor = index ? 2 : 0;
  return `<div class="storage-board"><div class="storage-title">${icon('grid', 16)} Seat numbers <small>4 bytes per element</small></div>
    <div class="address-row">${values.map((value, i) => `<div class="address-column ${cursor === i ? 'selected-cell' : ''}">
      <span class="address-pointer">${cursor === i ? '<b data-piece="cursor">↓</b>' : ''}</span><small>seatNumbers[${i}]</small><strong>${value}</strong><code>0x${(4096 + i * 4).toString(16)}</code>
    </div>`).join('')}</div><div class="storage-note">${['Start at the first byte of the array.', 'Skip two adjacent four-byte elements.', 'Read the value in the selected slot.'][index]}</div></div>`;
}

function vectorDiagram(index) {
  function row(name, values, width, active) {
    return `<div class="allocation-row ${active ? 'live-allocation' : ''}"><strong>${name}</strong><div>${Array.from({length:width}, (_, i) =>
      `<span class="allocation-cell">${values[i] ? `<b data-piece="song-${values[i]}">${values[i]}</b>` : '·'}</span>`).join('')}</div></div>`;
  }
  return `<div class="storage-board"><div class="storage-title">${icon('layers',16)} Playlist storage <small>One possible growth policy</small></div>
    ${row(index === 2 ? 'Old · released' : 'Old buffer', index === 0 ? ['A','B','C'] : [], 3, index === 0)}
    ${row(index === 0 ? 'New · pending' : 'New buffer', index === 0 ? [] : index === 1 ? ['A','B','C'] : ['A','B','C','D'], 6, index > 0)}
    <div class="storage-note">Next song ${index < 2 ? '<b data-piece="song-D">D</b>' : 'inserted'} · A dot marks a slot without a live song.</div></div>`;
}

function stackDiagram(index) {
  return `<div class="storage-board"><div class="storage-title">${icon('layers',16)} Photo editor <small>Illustrative call stack</small></div>
    <div class="stack-illustration"><div class="frame-space">${index === 1 ? '<span class="stack-frame" data-piece="resize"><b>resize()</b><small>width = 800 · return to openPhoto</small></span>' : '<span class="vacant-frame">No resize frame</span>'}
    <span class="stack-frame" data-piece="openPhoto"><b>openPhoto()</b><small>${index === 1 ? 'waiting for resize' : index === 0 ? 'about to call resize' : 'resumed after return'}</small></span></div>
    <div class="storage-note">${['Enter the caller.', 'Push a frame for the callee.', 'Pop the callee’s frame.'][index]}</div></div></div>`;
}

function boardDiagram(model, index) {
  return `<div class="state-board">${model.regions.map((region, lane) => {
    const tokens = model.frames[index][lane];
    const changed = index > 0 && tokens.join(';') !== model.frames[index - 1][lane].join(';');
    return `<div class="state-region tone-${lane} ${changed ? 'region-change' : ''}"><div class="region-head">${icon(['layers', 'braces', 'terminal'][lane], 16)}<strong>${escape(region)}</strong></div>
      <div class="state-items">${tokens.length ? tokens.map(value => `<span class="state-item" data-piece="${escape(value)}">${escape(value)}</span>`).join('') : '<span class="empty-slot" aria-label="Empty">—</span>'}</div>
    </div>`;
  }).join('')}</div>`;
}

// Match objects present in successive snapshots so transferred values visibly travel
// between regions. Duplicate values are matched once each, in reading order.
function paintSnapshot(target, html, animate) {
  const before = new Map();
  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const token of target.querySelectorAll('[data-piece]')) {
      const key = token.dataset.piece;
      if (!before.has(key)) before.set(key, []);
      before.get(key).push({ bounds: token.getBoundingClientRect(), text: token.textContent });
    }
  }
  target.innerHTML = html;
  if (!before.size) return;
  for (const token of target.querySelectorAll('[data-piece]')) {
    const old = before.get(token.dataset.piece)?.shift();
    const rect = token.getBoundingClientRect();
    if (!old || old.text !== token.textContent) {
      token.animate([{ opacity: .1, transform: 'translateY(9px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 520 });
    } else {
      const dx = old.bounds.left - rect.left;
      const dy = old.bounds.top - rect.top;
      if (Math.abs(dx) + Math.abs(dy) > 2) token.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
  }
}

function animateThreadEvent(canvas, step) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const main = '[data-lane="Main"]';
  const workerA = '[data-lane="Worker A"]';
  const workerB = '[data-lane="Worker B"]';
  const events = [
    [], [[main, workerA, 'start A']], [[main, workerB, 'start B']],
    [[workerA, '[data-pixel="0"]', '+10'], [workerB, '[data-pixel="2"]', '+10']],
    [[workerA, '[data-pixel="1"]', '+10']], [[workerB, '[data-pixel="3"]', '+10']],
    [['.pixel-strip', main, 'read result']],
  ];
  const anchor = canvas.getBoundingClientRect();
  for (const [origin, destination, label] of events[step]) {
    const start = canvas.querySelector(origin).getBoundingClientRect();
    const end = canvas.querySelector(destination).getBoundingClientRect();
    const marker = document.createElement('span');
    marker.className = 'transfer-marker';
    marker.textContent = label;
    marker.setAttribute('aria-hidden', 'true');
    const x = start.left + start.width / 2 - anchor.left;
    const y = start.top + start.height / 2 - anchor.top;
    marker.style.left = x + 'px';
    marker.style.top = y + 'px';
    canvas.append(marker);
    const dx = end.left + end.width / 2 - anchor.left - x;
    const dy = end.top + end.height / 2 - anchor.top - y;
    marker.animate([
      { transform: 'translate(-50%,-50%)', opacity: 0 },
      { transform: 'translate(-50%,-50%)', opacity: 1, offset: .18 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`, opacity: 1, offset: .85 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`, opacity: 0 },
    ], { duration: 1450, easing: 'ease-in-out' }).onfinish = () => marker.remove();
  }
}

export function walkthroughMarkup(topic) {
  const story = stories[topic.id];
  return `<section class="walkthrough" id="walkthrough" aria-label="Animated walkthrough" tabindex="-1">
    <header class="walk-head"><div><span class="walk-label">${icon('flask', 15)} Guided example</span><h2>${escape(story.title)}</h2></div>
      <label>Choose a concept<select class="scene-select">${topic.concepts.map(([name], i) => `<option value="${i}">${escape(name)}</option>`).join('')}</select></label>
    </header>
    <div class="walk-mode-bar"><div class="walk-modes" role="group" aria-label="Walkthrough view">
      <button type="button" class="walk-mode-story" aria-pressed="true">Everyday example</button>
      <button type="button" class="walk-mode-tech" aria-pressed="false">Inside the computer</button>
    </div><p class="story-setup"></p></div>
    ${topic.id === 'threads' ? '<div class="schedule-controls"><label>Available CPU cores <select class="core-select"><option value="1">1 core</option><option value="2">2 cores</option></select></label><span class="core-note"></span></div>' : ''}
    <div class="walk-body"><div class="walk-stage"><div class="concept-movie"></div><div class="step-graph" hidden></div><div class="walk-canvas" hidden></div></div>
      <div class="walk-explanation" aria-live="polite" aria-atomic="true"><small class="scene-title"></small><h3 class="step-title"></h3><code class="step-value"></code><p class="step-detail"></p><p class="step-purpose"></p></div>
    </div>
    <div class="walk-footer"><div class="walk-buttons">
      <button type="button" class="button primary play-walk"></button>
      <button type="button" class="icon-button prev-walk" aria-label="Previous step">${icon('left', 16)}</button>
      <button type="button" class="icon-button next-walk" aria-label="Next step">${icon('arrow', 16)}</button>
      <span class="frame-count"></span></div>
      <a class="guided-code-link">Edit this concept’s code</a><a class="save-concept" download>Download concept GIF</a><a class="gif-download" hidden download>Detailed walkthrough GIF</a><div class="frame-rail" aria-label="Walkthrough steps"></div>
    </div>
    <details class="walk-terms"><summary>New to this lesson? Learn the terms</summary>
      <dl>${terms[topic.id].map(([term, meaning]) => `<div><dt>${escape(term)}</dt><dd>${escape(meaning)}</dd></div>`).join('')}</dl>
    </details>
    ${traceMarkup()}
  </section>`;
}

export function mountWalkthrough(panel, topic, initialConcept, onConceptChange) {
  const technical = stories[topic.id];
  const examples = topic.concepts.map((_, i) => {
    const { guide, model } = illustratedConcept(topic, i);
    return { guide, model, title: guide.story, steps: guide.steps.map(s => [s.title, s.result, s.text]) };
  });
  const trace = mountTrace(panel.querySelector('.trace-details'));
  const mobile = matchMedia('(max-width: 640px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const movie = panel.querySelector('.concept-movie');
  const canvas = panel.querySelector('.walk-canvas');
  const graph = panel.querySelector('.step-graph');
  const storyButton = panel.querySelector('.walk-mode-story');
  const techButton = panel.querySelector('.walk-mode-tech');
  let scenes = examples;
  const inStory = () => scenes === examples;
  const select = panel.querySelector('.scene-select');
  const play = panel.querySelector('.play-walk');
  const previous = panel.querySelector('.prev-walk');
  const next = panel.querySelector('.next-walk');
  const rail = panel.querySelector('.frame-rail');
  const coreSelect = panel.querySelector('.core-select');
  let concept = 0;
  let index = 0;
  let timer;
  let timeLeft;
  let deadline;
  function stop() {
    clearTimeout(timer);
    timer = undefined;
    panel.classList.remove('walk-playing');
    play.innerHTML = icon('play', 15) + (index === scenes[concept].steps.length - 1 ? ' Replay' : ' Play');
    play.setAttribute('aria-label', 'Play animation');
    play.setAttribute('aria-pressed', 'false');
  }
  function paint(animate = true) {
    const scene = scenes[concept];
    const [action, value, detail] = scene.steps[index];
    if (inStory()) {
      movie.innerHTML = filmFrame(topic, concept, scene.guide, scene.model, index, {
        mobile: mobile.matches, motion: animate && !reducedMotion.matches,
      });
    } else {
      const model = boards[topic.id][concept];
      const cores = Number(coreSelect?.value || 1);
      let diagram;
      if (!model) diagram = processDiagram(index, cores);
      else if (topic.id === 'arrays' && concept === 0) diagram = arrayDiagram(index);
      else if (topic.id === 'sequences' && concept === 0) diagram = vectorDiagram(index);
      else if (topic.id === 'memory-layout' && concept === 1) diagram = stackDiagram(index);
      else diagram = boardDiagram(model, index);
      graph.innerHTML = hasFilm(topic.id,concept)
        ? filmSvg(topic.id,concept,scene,{step:index,animate:animate && !matchMedia('(prefers-reduced-motion: reduce)').matches,prefix:'guided-'+topic.id+'-'+concept+'-'+index})
        : responsiveGraph(scene,index);
      paintSnapshot(canvas, diagram, animate);
      if (coreSelect) {
        panel.querySelector('.core-note').textContent = cores === 1 ? 'Runnable threads take turns on the core.' : 'Two threads can execute in the same time slice.';
        if (!model && animate) animateThreadEvent(canvas, index);
      }
    }
    const isLast = index === scene.steps.length - 1;
    panel.querySelector('.step-purpose').textContent = inStory()
      ? (isLast ? scene.guide.takeaway : '')
      : purposes[topic.id][concept];
    panel.querySelector('.scene-title').textContent = topic.concepts[concept][0];
    panel.querySelector('.step-title').textContent = action;
    panel.querySelector('.step-value').textContent = value;
    panel.querySelector('.step-detail').textContent = detail;
    panel.querySelector('.frame-count').textContent = `Step ${index + 1} of ${scene.steps.length}`;
    previous.disabled = index === 0;
    next.disabled = index === scene.steps.length - 1;
    Array.from(rail.children).forEach((button, i) => button.setAttribute('aria-current', i === index ? 'step' : 'false'));
    if (!timer) stop();
  }
  function choose(i, notify = true) {
    if (notify) onConceptChange(i);
    concept = i;
    const { guide } = examples[i];
    const story = inStory();
    panel.dataset.view = story ? 'story' : 'technical';
    panel.querySelector('.walk-head h2').textContent = story ? guide.story : technical.scenes[i].title;
    panel.querySelector('.story-setup').textContent = story ? guide.situation + ' ' + guide.goal : technical.setup;
    storyButton.setAttribute('aria-pressed', String(story));
    techButton.setAttribute('aria-pressed', String(!story));
    movie.hidden = !story;
    graph.hidden = canvas.hidden = story;
    if (coreSelect) panel.querySelector('.schedule-controls').hidden = story || Boolean(boards[topic.id][i]);
    trace.choose(guide);
    panel.querySelector('.guided-code-link').href = '#/'+topic.track.id+'/lesson/'+topic.id+'/'+(i+1)+'/code';
    panel.querySelector('.save-concept').href = (story ? './films/' : './diagrams/') + topic.id+'-'+(i+1)+'.gif';
    const gif = gifScenes[topic.id];
    const download = panel.querySelector('.gif-download');
    download.hidden = story || !gif || gif[0] !== i;
    if (!download.hidden) download.href = './assets/' + gif[1] + '.gif';
    index = 0;
    timeLeft = undefined;
    stop();
    select.value = String(i);
    rail.innerHTML = scenes[i].steps.map(([title], n) => `<button type="button" data-frame="${n}" title="${escape(title)}" aria-label="Step ${n + 1}: ${escape(title)}">${n + 1}</button>`).join('');
    paint(false);
  }
  function advance() {
    // Base dwell time on the caption length, leaving time to read each frame.
    const words = scenes[concept].steps[index][2].split(/\s+/).length;
    const duration = timeLeft ?? Math.max(3600, words * 250);
    timeLeft = undefined;
    deadline = performance.now() + duration;
    panel.style.setProperty('--frame-duration', duration + 'ms');
    panel.classList.add('walk-playing');
    timer = setTimeout(() => {
      index++;
      paint();
      if (index < scenes[concept].steps.length - 1) advance();
      else stop();
    }, duration);
    play.innerHTML = icon('pause', 15) + ' Pause';
    play.setAttribute('aria-label', 'Pause animation');
    play.setAttribute('aria-pressed', 'true');
  }
  play.onclick = () => {
    if (timer) {
      timeLeft = Math.max(0, deadline - performance.now());
      panel.querySelectorAll('.walk-stage svg').forEach(svg => svg.pauseAnimations());
      stop();
      return;
    }
    if (index === scenes[concept].steps.length - 1) index = 0;
    if (timeLeft == null) paint();
    else panel.querySelectorAll('.walk-stage svg').forEach(svg => svg.unpauseAnimations());
    advance();
  };
  function seek(i) { stop(); timeLeft = undefined; index = i; paint(); }
  previous.onclick = () => seek(index - 1);
  next.onclick = () => seek(index + 1);
  rail.onclick = event => {
    const button = event.target.closest('[data-frame]');
    if (button) seek(Number(button.dataset.frame));
  };
  if (coreSelect) coreSelect.onchange = () => { stop(); paint(false); };
  select.onchange = () => choose(Number(select.value));
  function changeView(view) {
    if (scenes === view) return;
    scenes = view;
    choose(concept, false);
  }
  storyButton.onclick = () => changeView(examples);
  techButton.onclick = () => changeView(technical.scenes);
  const onLayout = () => { if (inStory()) paint(false); };
  const onVisibility = () => { if (document.hidden && timer) play.click(); };
  document.addEventListener('visibilitychange', onVisibility);
  mobile.addEventListener('change', onLayout);
  reducedMotion.addEventListener('change', onLayout);
  choose(initialConcept);
  return {
    choose,
    chooseStory(i) { scenes = examples; choose(i); },
    destroy() {
      stop();
      trace.destroy();
      mobile.removeEventListener('change', onLayout);
      reducedMotion.removeEventListener('change', onLayout);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
