import { tracks, lessons, lessonsFor } from './curriculum.mjs';
import { escape, highlight, icon, visuals } from './ui.mjs';

import { stories } from './stories/index.mjs';
import { mountWalkthrough, walkthroughMarkup } from './walkthrough.mjs';

let walkthrough;
const main = document.querySelector('#main');
const sidebar = document.querySelector('#sidenav');
const topbar = document.querySelector('#topbar');
const shade = document.querySelector('#shade');
const search = document.querySelector('#search');
const query = document.querySelector('#query');
const results = document.querySelector('#results');

const storageKey = 'interview-prep-progress-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch {}
const completed = new Set(Array.isArray(saved.completed) ? saved.completed : []);
const recent = saved.recent && typeof saved.recent === 'object' ? saved.recent : {};

const repo = 'https://github.com/thedeveloperyug/interview-prep';
const findLesson = id => lessons.find(topic => topic.id === id);
const topicHref = topic => `#/${topic.track.id}/lesson/${topic.id}`;
const trackHref = track => `#/${track.id}`;
const chapterHref = (track, module) => `#/${track.id}/chapter/${module.id}`;
const twoDigits = number => String(number).padStart(2, '0');
const lessonNumber = topic => `${topic.chapterIndex + 1}.${topic.lessonIndex + 1}`;
const getCount = topics => topics.filter(topic => completed.has(topic.id)).length;
const pct = (done, total) => total ? Math.round(100 * done / total) : 0;
const difficulty = level => `<span class="difficulty ${level.toLowerCase()}"><span></span>${level}</span>`;
let activeRun;
let noticeTimer;
let current;

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ completed: [...completed], recent })); } catch {}
}

function readRoute() {
  const hash = location.hash;
  const [name, subpage, id, conceptNumber] = hash.startsWith('#/') ? hash.slice(2).split('/') : [];
  if (name === 'lab' || name === 'progress') return { view: name, track: tracks[0] };
  const track = tracks.find(item => item.id === name) || tracks[0];
  const topic = subpage === 'lesson' && findLesson(id);
  if (topic && topic.track === track) {
    const requested = Number(conceptNumber) - 1;
    const concept = Number.isInteger(requested) && requested >= 0 && requested < topic.concepts.length ? requested : 0;
    return { view: 'lesson', track, topic, module: topic.module, concept };
  }
  const module = subpage === 'chapter' && track.chapters.find(item => item.id === id);
  if (module) return { view: 'chapter', track, module };
  if ((name && name !== track.id) || subpage) return { view: 'missing', track };
  return { view: 'overview', track };
}

function navItem(label, iconName, href, active = false, color = '') {
  return `<a class="nav-link ${active ? 'active' : ''} ${color}" href="${href}" ${active ? 'aria-current="page"' : ''}>
    ${icon(iconName, 18)}<span>${label}</span>${active ? `<span class="nav-active-dot"></span>` : ''}
  </a>`;
}

function renderSidebar() {
  const { view, track, module, topic } = current;
  const inCurriculum = view === 'lesson' || view === 'chapter';
  const topics = lessonsFor(track);
  const count = getCount(topics);
  const total = topics.length;
  sidebar.innerHTML = `
    <a class="brand" href="#/cpp"><span class="mark">${icon('terminal', 23)}</span><span>Interview Prep<small>LEARNING WORKSPACE</small></span></a>
    <nav class="side-content">
      ${inCurriculum ? `
        <a class="back-track" href="${trackHref(track)}">${icon('left', 16)} ${track.name} overview</a>
        <div class="nav-heading">CURRICULUM</div>
        <div class="side-chapters">
          ${track.chapters.map((entry, index) => `
            <details class="side-chapter" ${entry === module ? 'open' : ''}>
              <summary><span class="side-number">${twoDigits(index + 1)}</span><span>${entry.title}</span>${icon('down', 14)}</summary>
              <ul>${entry.lessons.map(item => {
                const link = findLesson(item.id);
                return `<li><a href="${topicHref(link)}" ${link === topic ? 'aria-current="page"' : ''}><span>${item.title}</span>${completed.has(item.id) ? icon('check', 14) : ''}</a></li>`;
              }).join('')}</ul>
            </details>
          `).join('')}
        </div>
      ` : `
        <div class="nav-heading">WORKSPACE</div>
        ${navItem('Overview', 'home', '#/', view === 'overview' && !location.hash.startsWith('#/cpp') && track === tracks[0])}
        ${navItem('Visual Lab', 'flask', '#/lab', view === 'lab')}
        ${navItem('My Progress', 'chart', '#/progress', view === 'progress')}
        <div class="nav-heading tracks-label">TECH STACKS</div>
        ${tracks.map(entry => navItem(entry.name, entry.icon, trackHref(entry), view === 'overview' && entry === track && location.hash === trackHref(entry), entry.id)).join('')}
      `}
    </nav>
    <div class="side-footer">
      <a class="side-progress" href="#/progress">
        <span class="side-progress-label"><span>${icon('chart', 15)} ${track.name} progress</span><strong>${pct(count, total)}%</strong></span>
        <span class="meter"><span style="--filled:${pct(count, total)}%"></span></span>
        <span class="side-progress-count">${count} of ${total} lessons complete</span>
      </a>
    </div>`;
}

function breadcrumb() {
  const { view, track, module, topic } = current;
  const parts = [
    ['Workspace', '#/'],
    [view === 'lab' ? 'Visual Lab' : view === 'progress' ? 'My Progress' : track.name, module ? trackHref(track) : null],
    ...(module ? [[topic ? module.title : 'Chapter ' + (track.chapters.indexOf(module) + 1), topic ? chapterHref(track, module) : null]] : []),
  ];
  return parts.map(([label, href], i) => `${i ? icon('onward', 13) : ''}${href ? `<a href="${href}">${label}</a>` : `<span>${label}</span>`}`).join('');
}

function renderTopbar() {
  topbar.innerHTML = `
    <button class="icon-button menu-button" type="button" id="show-menu" aria-controls="sidenav" aria-expanded="false" aria-label="Open navigation">${icon('menu')}</button>
    <nav class="crumb" aria-label="Breadcrumb">${breadcrumb()}</nav>
    <div class="top-actions">
      <button class="search-trigger" id="open-search" type="button" aria-label="Search lessons" aria-keyshortcuts="Control+k Meta+k">
        ${icon('search', 17)}<span>Search lessons...</span><kbd>Ctrl K</kbd>
      </button>
      <a class="github-link" href="${repo}" target="_blank" rel="noopener" aria-label="Source on GitHub">${icon('github', 19)}<span>GitHub</span>${icon('external', 13)}</a>
    </div>`;
}

function progressRing(number) {
  return `<span class="progress-ring" style="--filled:${number}%"><span>${number}%</span></span>`;
}

function visualCard([key, visual]) {
  return `<a class="visual-card ${visual.color}" href="${topicHref(findLesson(visual.topic))}${visual.concept ? `/${visual.concept}` : ''}">
    <div class="visual-img"><img src="./assets/${key}-preview.webp" width="660" height="266" alt="" loading="lazy"><span class="visual-badge">${icon(visual.icon, 16)}</span></div>
    <div class="visual-card-copy"><div><h3>${visual.title}</h3><p>${visual.summary}</p></div><span class="go">${icon('arrow', 18)}</span></div>
  </a>`;
}

function chapterCard(track, module, index) {
  const done = getCount(module.lessons);
  const first = findLesson(module.lessons[0].id);
  return `<a class="chapter-card" href="${chapterHref(track, module)}">
    <div class="chapter-card-top"><span class="chapter-icon ${index % 2 ? 'alt' : ''}">${icon(module.icon, 21)}</span><span class="eyebrow">CHAPTER ${twoDigits(index + 1)}</span>${difficulty(module.level)}</div>
    <h3>${module.title}</h3><p>${module.summary}</p>
    <div class="chapter-card-bottom"><span>${icon('book', 15)} ${module.lessons.length} lessons</span>${done ? `<span>${done} complete</span>` : `<span class="chapter-first">Starts with ${first.title}</span>`}<span class="go">${icon('arrow', 17)}</span></div>
  </a>`;
}

function labPage() {
  return `<div class="page"><div class="page-heading"><div><h1>Visual Lab</h1><p>Explore a worked example, then choose a concept to see how its state changes.</p></div></div>
    <div class="visual-grid">${Object.entries(visuals).slice(0, 3).map(visualCard).join('')}</div>
    ${tracks[0].chapters.map(module => `<section class="dashboard-section"><div class="section-heading"><h2>${module.title}</h2></div>
      <div class="lab-directory">${module.lessons.map(item => `<a href="${topicHref(findLesson(item.id))}"><span><strong>${escape(item.title)}</strong><small>${escape(stories[item.id].title)}</small></span>${icon('onward', 15)}</a>`).join('')}</div></section>`).join('')}</div>`;
}

function overview(track) {
  const all = lessonsFor(track);
  const done = getCount(all);
  const last = findLesson(recent[track.id]);
  const unfinished = all.find(item => !completed.has(item.id)) || all[0];
  const next = last?.track === track && !completed.has(last.id) ? last : findLesson(unfinished.id);
  const cppVisuals = Object.entries(visuals).slice(0, 3);
  return `
    <div class="page dashboard">
      <div class="page-heading"><div><h1>Learning Tracks</h1><p>Study the concepts. Run the examples. Practice for the interview.</p></div><span class="page-context"><span></span> ${track.id === 'cpp' ? 'FULL CURRICULUM' : 'STARTER TRACK'}</span></div>
      <section class="hero hero-${track.id}" aria-label="${track.name} track overview">
        ${track.id === 'cpp' ? `<img class="hero-art" src="./assets/cpp-chip.webp" alt="" fetchpriority="high">` : `<span class="hero-symbol">${icon(track.icon, 160)}</span>`}
        <div class="hero-content">
          <div class="hero-tag">${icon(track.icon, 16)} ${track.tag}</div>
          <h2>${track.title}</h2>
          <p>${track.summary}</p>
          <div class="hero-action"><a class="button primary" href="${topicHref(next)}">${last ? (done === all.length ? 'Review lessons' : 'Continue learning') : 'Start learning'}${icon('arrow', 18)}</a><span class="hero-count">${track.chapters.length} ${track.chapters.length === 1 ? 'chapter' : 'chapters'} <b>·</b> ${all.length} lessons</span></div>
        </div>
        <a class="hero-progress" href="#/progress">${progressRing(pct(done, all.length))}<span><strong>Your progress</strong><small>${done} of ${all.length} lessons</small></span></a>
      </section>
      ${track.id === 'cpp' ? `
        <section class="dashboard-section" aria-labelledby="lab-heading">
          <div class="section-heading"><div><h2 id="lab-heading">Visual Lab</h2><p>See what happens under the hood.</p></div><a class="secondary-link" href="#/lab">All visualizations ${icon('arrow', 16)}</a></div>
          <div class="visual-grid">${cppVisuals.map(visualCard).join('')}</div>
        </section>
      ` : ''}
      <section class="dashboard-section" aria-labelledby="roadmap-heading">
        <div class="section-heading"><div><h2 id="roadmap-heading">Chapter Roadmap</h2><p>${track.id === 'cpp' ? 'From your first compilation to modern systems programming.' : track.chapters[0].summary}</p></div></div>
        <div class="chapter-grid">${track.chapters.map((module, index) => chapterCard(track, module, index)).join('')}</div>
      </section>
    </div>`;
}

function chapterPage(track, module) {
  const index = track.chapters.indexOf(module);
  return `<div class="page narrow">
    <a class="back-track inline-back" href="${trackHref(track)}">${icon('left', 16)} ${track.name} overview</a>
    <div class="page-heading"><div><div class="eyebrow">CHAPTER ${twoDigits(index + 1)}</div><h1>${module.title}</h1><p>${module.summary}</p></div>${difficulty(module.level)}</div>
    <div class="lesson-list">
      ${module.lessons.map(item => {
        const topic = findLesson(item.id);
        return `<a href="${topicHref(topic)}"><span class="lesson-list-index">${lessonNumber(topic)}</span><span><strong>${topic.title}</strong><small>${topic.intro}</small></span><span class="go">${icon(completed.has(topic.id) ? 'check' : 'arrow', 18)}</span></a>`;
      }).join('')}
    </div>
  </div>`;
}

function diagram(topic) {
  return `<section class="panel diagram" aria-label="Concept diagram"><div class="panel-head"><span>${icon('branch', 18)} Concept diagram</span></div><ol class="blocks">${topic.flow.map((label, index) => `<li><span class="block-index">${twoDigits(index + 1)}</span><span>${label}</span></li>`).join('')}</ol></section>`;
}

function lessonPage(topic) {
  const { track, module } = topic;
  const sequence = lessons.filter(item => item.track === track);
  const position = sequence.indexOf(topic);
  const previous = sequence[position - 1];
  const after = sequence[position + 1];
  const story = stories[topic.id];
  const introduction = `<div class="lesson-kicker"><span class="eyebrow">LESSON ${lessonNumber(topic)}</span>${difficulty(module.level)}</div>
    <h1>${topic.title}</h1><p class="lead">${escape(story?.setup || topic.intro)}</p>`;
  return `<div class="page lesson-page">
    ${story ? `<header class="story-intro lesson-copy">${introduction}</header>${walkthroughMarkup(topic)}` : ''}
    <div class="lesson-layout">
      <article class="lesson-copy">
        ${story ? '' : introduction}
        ${topic.id === 'threads' ? `<section class="thread-primer"><h2>What is a thread?</h2>
          <p>Opening the editor starts a <strong>process</strong>, a running instance of the program. A <strong>thread</strong> is one sequence of instructions inside it. Each thread keeps track of its own next instruction and active function calls. The threads can reach the same image through the process’s address space.</p>
          <p>For a large photo, divide the pixels into non-overlapping ranges. Two workers can shorten the edit on a multicore CPU. On a single core the scheduler can still give the toolbar a turn between pieces of background work. Creating and scheduling threads costs time, so a real editor would often reuse workers for many photos. Four pixels here make every write easy to follow.</p>
          </section>` : ''}
        <div class="jump-links"><a href="#concepts" data-anchor="concepts">Concepts</a><a href="#example" data-anchor="example">Code example</a><a href="#practice" data-anchor="practice">Interview question</a></div>
        <section class="concept-section" id="concepts">
          <h2>Core concepts</h2>
          ${topic.concepts.map(([name, explanation], i) => {
            const scene = story?.scenes[i];
            return `<div class="concept"><h3>${escape(name)}</h3><p>${escape(explanation)}</p>
              ${scene ? `<details class="worked-example"><summary>${escape(scene.title)}</summary><ol>${scene.steps.map(([action, value, text]) => `<li><strong>${escape(action)}</strong> <code>${escape(value)}</code><p>${escape(text)}</p></li>`).join('')}</ol></details>
                <button type="button" class="watch-link" data-watch="${i}">${icon('play', 14)} Watch this example</button>` : ''}
            </div>`;
          }).join('')}
        </section>
        <section class="practice" id="practice"><div class="practice-label">${icon('help', 19)} Interview question</div><h2>${topic.question}</h2>
          <details><summary>Reveal answer ${icon('down', 15)}</summary><p>${topic.answer}</p></details>
        </section>
        ${topic.id === 'threads' ? '<p class="thread-sources">Further reading · <a href="https://man7.org/linux/man-pages/man7/pthreads.7.html">Linux thread memory</a> · <a href="https://eel.is/c++draft/thread.thread.member">C++ join semantics</a></p>' : ''}
        <div class="lesson-navigation">
          <button class="button primary complete-button" type="button" aria-pressed="${completed.has(topic.id)}">${icon('check', 18)}<span>${completed.has(topic.id) ? 'Completed' : 'Mark complete'}</span></button>
          <div>${previous ? `<a class="button quiet" href="${topicHref(previous)}" aria-label="Previous lesson: ${previous.title}">${icon('left', 17)} Previous</a>` : ''}
            ${after ? `<a class="button quiet" href="${topicHref(after)}" aria-label="Next lesson: ${after.title}">Next ${icon('arrow', 17)}</a>` : `<a class="button quiet" href="#/progress">Progress ${icon('arrow', 17)}</a>`}</div>
        </div>
      </article>
      <aside class="lesson-tools" aria-label="Diagram and code example">
        ${story ? '' : diagram(topic)}
        <section class="panel code-panel" id="example" aria-label="Runnable C++ example">
          <div class="panel-head code-head"><span>${icon('code', 18)} main.cpp</span><button class="icon-button copy-button" type="button" aria-label="Copy C++ code">${icon('copy', 17)}</button></div>
          ${story ? `<details class="program-note"><summary>Walk through this program</summary><p>${escape(story.programNote)}</p></details>` : ''}
          <pre class="source" tabindex="0"><code>${highlight(topic.code)}</code></pre>
          <div class="runner-toolbar"><span>C++23 · WebAssembly</span><button type="button" class="button run-button">${icon('play', 16)} Run example</button></div>
          <div class="console"><div class="console-heading">${icon('terminal', 15)} <span>OUTPUT</span><span class="run-status"></span></div><pre class="output" aria-live="polite">Run the example to see its output.</pre></div>
        </section>
      </aside>
    </div>
  </div>`;
}

function progress() {
  return `<div class="page narrow">
    <div class="page-heading"><div><h1>My Progress</h1><p>Lessons you mark complete are saved in this browser.</p></div></div>
    <div class="progress-list">${tracks.map(track => {
      const all = lessonsFor(track);
      const done = getCount(all);
      return `<section class="progress-panel">
        <div class="progress-panel-heading">${progressRing(pct(done, all.length))}<div><h2>${track.name}</h2><p>${done} of ${all.length} lessons complete</p></div><a class="secondary-link" href="${trackHref(track)}">Open track ${icon('arrow', 16)}</a></div>
        <ul>${track.chapters.map(module => `<li><a href="${chapterHref(track, module)}">${module.title}</a><span>${getCount(module.lessons)}/${module.lessons.length}</span></li>`).join('')}</ul>
      </section>`;
    }).join('')}</div>
  </div>`;
}

function render({ focus = false } = {}) {
  walkthrough?.destroy();
  walkthrough = undefined;
  activeRun?.();
  current = readRoute();
  if (current.topic) {
    recent[current.track.id] = current.topic.id;
    persist();
  }
  renderSidebar();
  renderTopbar();
  switch (current.view) {
    case 'lesson': main.innerHTML = lessonPage(current.topic); break;
    case 'chapter': main.innerHTML = chapterPage(current.track, current.module); break;
    case 'progress': main.innerHTML = progress(); break;
    case 'lab': main.innerHTML = labPage(); break;
    case 'missing': main.innerHTML = '<div class="page"><h1>Lesson unavailable</h1><p>Find the topic in the curriculum.</p><a class="button primary" href="#/">Open overview</a></div>'; break;
    default: main.innerHTML = overview(current.track);
  }
  if (current.topic && stories[current.topic.id]) {
    walkthrough = mountWalkthrough(main.querySelector('#walkthrough'), current.topic, current.concept, index => {
      const href = topicHref(current.topic) + (index ? '/' + (index + 1) : '');
      if (location.hash !== href) history.replaceState(null, '', href);
    });
  }
  document.title = `${current.topic?.title || current.module?.title || ({ lab: 'Visual Lab', progress: 'My Progress' }[current.view] ?? current.track.title)} · Interview Prep`;
  setMenu(false);
  window.scrollTo(0, 0);
  if (focus) main.focus({ preventScroll: true });
}

function setMenu(open) {
  sidebar.classList.toggle('menu-open', open);
  shade.hidden = !open;
  document.querySelector('#show-menu')?.setAttribute('aria-expanded', open);
}

function openSearch() {
  query.value = '';
  renderResults();
  search.showModal();
  query.focus();
}

function renderResults() {
  const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matched = lessons.map(topic => {
    const title = topic.title.toLowerCase();
    const names = topic.concepts.map(([name]) => name).join(' ').toLowerCase();
    const story = stories[topic.id];
    const scenarios = story ? [story.title, story.setup, ...story.scenes.map(scene => scene.title)] : [];
    const content = [title, names, ...scenarios, topic.module.title, topic.track.name, topic.intro, ...topic.concepts.flat()].join(' ').toLowerCase();
    if (!terms.every(term => content.includes(term))) return null;
    const score = terms.reduce((sum, term) => sum + (title.includes(term) ? 10 : names.includes(term) ? 4 : 1), 0);
    return { topic, score };
  }).filter(Boolean).sort((first, second) => second.score - first.score);
  results.innerHTML = matched.length ? matched.slice(0, 12).map(({ topic }) =>
    `<li><a href="${topicHref(topic)}"><span>${icon(topic.track.icon, 18)}</span><span><strong>${topic.title}</strong><small>${topic.track.name} / ${topic.module.title}</small></span>${icon('onward', 16)}</a></li>`).join('') :
    '<li class="empty-results">No matching lessons.</li>';
}

function notify(message) {
  const notice = document.querySelector('#notice');
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2400);
}

async function enableThreads(topic, output) {
  if (!navigator.serviceWorker) {
    output.textContent = 'This browser cannot enable WebAssembly threads here. Copy the example to run it in a local C++23 compiler.';
    return;
  }
  output.textContent = 'Enabling browser threads…';
  try {
    const registration = await navigator.serviceWorker.register('./isolation-sw.js');
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Service worker did not activate')), 6000)),
    ]);
    if (!registration.active) throw new Error('The service worker is not active');
    if (current.topic !== topic) return;
    sessionStorage.setItem('interview-prep-run-after-reload', topic.id);
    location.reload();
  } catch {
    output.textContent = 'Browser threads could not be enabled. Copy the example to run it in a local C++23 compiler.';
  }
}

function runExample(topic, afterReload = false) {
  const button = main.querySelector('.run-button');
  const output = main.querySelector('.output');
  const status = main.querySelector('.run-status');
  if (!button || activeRun) return;
  if (topic.threading && !crossOriginIsolated) {
    if (afterReload) {
      output.textContent = 'Browser threads are unavailable. Copy the example to run it in a local C++23 compiler.';
      return;
    }
    button.disabled = true;
    enableThreads(topic, output).finally(() => { button.disabled = false; });
    return;
  }
  button.disabled = true;
  output.textContent = '';
  status.textContent = 'Running…';
  const worker = new Worker(new URL('./run-worker.mjs', import.meta.url), { type: 'module' });
  const timer = setTimeout(() => finish('Timed out', 'The example did not finish in time.'), 12000);

  function stop() {
    clearTimeout(timer);
    worker.terminate();
    activeRun = null;
  }
  function finish(label, message) {
    if (message) output.textContent += (output.textContent ? '\n' : '') + message;
    status.textContent = label;
    button.disabled = false;
    stop();
  }

  activeRun = stop;
  worker.onmessage = ({ data: { type, value } }) => {
    if (type === 'complete') finish('Finished');
    else if (type === 'error') finish('Run failed', value);
    else output.textContent += (output.textContent ? '\n' : '') + value;
  };
  worker.onerror = () => finish('Run failed', 'The runner could not load. Reload the page and try again.');
  worker.postMessage({ lessonId: topic.id, threaded: topic.threading });
}

document.querySelector('#search-icon').innerHTML = icon('search', 20);
document.querySelector('#close-search').addEventListener('click', () => search.close());
query.addEventListener('input', renderResults);
query.addEventListener('keydown', event => {
  if (event.key === 'Enter') results.querySelector('a')?.click();
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    results.querySelector('a')?.focus();
  }
});
results.addEventListener('keydown', event => {
  const item = document.activeElement.closest('li');
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (event.key === 'ArrowDown') item?.nextElementSibling?.querySelector('a')?.focus();
    else if (item?.previousElementSibling) item.previousElementSibling.querySelector('a')?.focus();
    else query.focus();
  }
});
search.addEventListener('click', event => {
  if (event.target === search || event.target.closest('a')) search.close();
});

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!search.open) openSearch();
  } else if (event.key === 'Escape' && !shade.hidden) {
    setMenu(false);
    document.querySelector('#show-menu')?.focus();
  }
});

document.addEventListener('click', async event => {
  if (event.target.closest('#open-search')) openSearch();
  if (event.target.closest('#show-menu')) {
    setMenu(shade.hidden);
    if (!shade.hidden) sidebar.querySelector('a')?.focus();
  }
  if (event.target === shade) {
    setMenu(false);
    document.querySelector('#show-menu')?.focus();
  }
  if (event.target.closest('a[href="#main"]')) {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  }
  const anchor = event.target.closest('[data-anchor]');
  if (anchor) {
    event.preventDefault();
    const target = document.getElementById(anchor.dataset.anchor);
    target?.setAttribute('tabindex', '-1');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }
  const complete = event.target.closest('.complete-button');
  if (complete) {
    const id = current.topic.id;
    if (completed.has(id)) completed.delete(id);
    else completed.add(id);
    complete.setAttribute('aria-pressed', completed.has(id));
    complete.querySelector('span').textContent = completed.has(id) ? 'Completed' : 'Mark complete';
    persist();
    renderSidebar();
  }
  if (event.target.closest('.run-button')) runExample(current.topic);
  if (event.target.closest('.copy-button')) {
    try {
      await navigator.clipboard.writeText(current.topic.code);
      notify('C++ code copied.');
    } catch {
      notify('Select the code to copy it.');
    }
  }
  const watch = event.target.closest('[data-watch]');
  if (watch && walkthrough) {
    walkthrough.choose(Number(watch.dataset.watch));
    const player = document.querySelector('#walkthrough');
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: 'start' });
  }
});

window.addEventListener('hashchange', () => render({ focus: true }));
render();
try {
  const pending = sessionStorage.getItem('interview-prep-run-after-reload');
  if (pending) sessionStorage.removeItem('interview-prep-run-after-reload');
  if (current.topic && pending === current.topic.id) runExample(current.topic, true);
} catch {}
