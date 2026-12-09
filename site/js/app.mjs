import { fieldNotes } from './trading/field-notes.mjs';
import { mountCodeReading } from './trading/reading.mjs';
import { applicationsPage, tradingLabPage, mountTradingWalk } from './trading/pages.mjs';
import { tradingLabs, coreAreas, labHref, sourceFile } from './trading/catalog.mjs';
import { tracks, lessons, lessonsFor } from './curriculum.mjs';
import { escape, highlight, icon, visuals } from './ui.mjs';

import { stories } from './stories/index.mjs';
import { mountWalkthrough, walkthroughMarkup } from './walkthrough.mjs';

import { illustratedConcept } from './concept-films/index.mjs';
import { filmFrame } from './concept-films/render.mjs';
import checkpoints from './concept-films/checkpoints.mjs';
import { playgroundMarkup, mountPlayground } from './playground.mjs';

import { handbookNotes, chapterLinks } from './handbook-notes.mjs';
import { conceptProgram } from './examples/index.mjs';
import { interviewPage, mountInterview, questions } from './interview.mjs';
import { osQuestions } from './os-curriculum.mjs';
const illustratedTrack = track => track.id === 'cpp' || track.id === 'os';
const smallFilm = window.matchMedia('(max-width: 760px)');

let activeProgram;
let playground;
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


let current;

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ completed: [...completed], recent })); } catch {}
}

function readRoute() {
  const hash = location.hash;
  const [name, subpage, id, conceptNumber, pane] = hash.startsWith('#/') ? hash.slice(2).split('/') : [];
  if (name === 'lab' || name === 'progress') return { view: name, track: tracks[0] };
  const track = tracks.find(item => item.id === name) || tracks[0];
  if (name === 'cpp' && subpage === 'applications') {
    if (!id) return { view: 'applications', track };
    const lab = tradingLabs.find(item => item.id === id);
    return lab ? { view: 'application', lab, track, showCode: conceptNumber === 'code' } : { view: 'missing', track };
  }
  if (illustratedTrack(track) && name === track.id && subpage === 'interview') return {view:'interview',track,questionId:id};
  const topic = subpage === 'lesson' && findLesson(id);
  if (topic && topic.track === track) {
    const requested = Number(conceptNumber) - 1;
    const concept = Number.isInteger(requested) && requested >= 0 && requested < topic.concepts.length ? requested : 0;
    return { view: 'lesson', track, topic, module: topic.module, concept, fullExample: conceptNumber === 'code', showCode: conceptNumber === 'code' || pane === 'code' };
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
        ${illustratedTrack(track) ? navItem(track.name+' Interview Preparation','help','#/'+track.id+'/interview',false) : ''}
        ${track.id==='cpp' ? navItem('C++ Example Applications','boxes','#/cpp/applications') : ''}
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
        ${navItem('C++ Interview Preparation', 'help', '#/cpp/interview', view === 'interview' && track.id === 'cpp')}
        ${navItem('C++ Example Applications','boxes','#/cpp/applications', view === 'application' || view === 'applications')}
        ${navItem('OS Interview Preparation', 'help', '#/os/interview', view === 'interview' && track.id === 'os')}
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
    [view === 'application' || view === 'applications' ? 'C++ Example Applications' : view === 'interview' ? track.name+' Interview Preparation' : view === 'lab' ? 'Visual Lab' : view === 'progress' ? 'My Progress' : track.name, view === 'application' ? '#/cpp/applications' : module ? trackHref(track) : null],
    ...(current.lab ? [[current.lab.title, null]] : []),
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
    <div class="visual-img"><img src="./assets/${visual.image || key+'-preview.webp'}" width="660" height="266" alt="" loading="lazy"><span class="visual-badge">${icon(visual.icon, 16)}</span></div>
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
    <div class="visual-grid">${Object.entries(visuals).map(visualCard).join('')}</div>
    ${tracks.filter(illustratedTrack).flatMap(track=>track.chapters).map(module => `<section class="dashboard-section"><div class="section-heading"><h2>${module.title}</h2></div>
      <div class="lab-directory">${module.lessons.map(item => `<a href="${topicHref(findLesson(item.id))}"><span><strong>${escape(item.title)}</strong><small>${escape(stories[item.id].title)}</small></span>${icon('onward', 15)}</a>`).join('')}</div></section>`).join('')}</div>`;
}

function overview(track) {
  const all = lessonsFor(track);
  const done = getCount(all);
  const last = findLesson(recent[track.id]);
  const unfinished = all.find(item => !completed.has(item.id)) || all[0];
  const next = last?.track === track && !completed.has(last.id) ? last : findLesson(unfinished.id);
  const cppVisuals = ['scanner','printer','threads'].map(key => [key,visuals[key]]);
  return `
    <div class="page dashboard">
      <div class="page-heading"><div><h1>Learning Tracks</h1><p>Study the concepts. Run the examples. Practice for the interview.</p></div><span class="page-context"><span></span> ${illustratedTrack(track) ? 'FULL CURRICULUM' : 'STARTER TRACK'}</span></div>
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
        <a class="interview-entry" href="#/cpp/applications"><span>${icon('boxes',22)} <strong>C++ Example Applications</strong></span><span>Trading systems &amp; eight core interview areas ${icon('arrow',16)}</span></a>
        <a class="interview-entry" href="#/cpp/interview"><span>${icon('help',22)} <strong>C++ Interview Preparation</strong></span><span>${questions.length} questions and answers ${icon('arrow',16)}</span></a>
        <section class="dashboard-section" aria-labelledby="lab-heading">
          <div class="section-heading"><div><h2 id="lab-heading">Visual Lab</h2><p>See what happens under the hood.</p></div><a class="secondary-link" href="#/lab">All visualizations ${icon('arrow', 16)}</a></div>
          <div class="visual-grid">${cppVisuals.map(visualCard).join('')}</div>
        </section>
      ` : ''}
      ${track.id==='os' ? `<a class="interview-entry" href="#/os/interview"><span>${icon('help',22)} <strong>Operating Systems Interview Preparation</strong></span><span>${osQuestions.length} questions and answers ${icon('arrow',16)}</span></a>` : ''}
      <section class="dashboard-section" aria-labelledby="roadmap-heading">
        <div class="section-heading"><div><h2 id="roadmap-heading">Chapter Roadmap</h2><p>${track.id === 'cpp' ? 'From your first compilation to modern systems programming.' : track.id === 'os' ? 'From your first system call to virtual memory, Linux and real-time scheduling.' : track.chapters[0].summary}</p></div></div>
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
        const links = illustratedTrack(track) ? `<nav class="chapter-stories" aria-label="Worked stories for ${escape(topic.title)}">
          ${topic.concepts.map(([name], i) => {
            const {guide} = illustratedConcept(topic,i);
            return `<a href="${topicHref(topic)}/${i+1}">${icon('play',15)}<span><b>${escape(name)}</b><small>${escape(guide.story)}</small></span></a>`;
          }).join('')}
        </nav>` : '';
        return `<div class="chapter-lesson"><a href="${topicHref(topic)}"><span class="lesson-list-index">${lessonNumber(topic)}</span><span><strong>${topic.title}</strong><small>${topic.intro}</small></span><span class="go">${icon(completed.has(topic.id) ? 'check' : 'arrow', 18)}</span></a>${links}</div>`;
      }).join('')}
    </div>
  </div>`;
}

function diagram(topic) {
  return `<section class="panel diagram" aria-label="Concept diagram"><div class="panel-head"><span>${icon('branch', 18)} Concept diagram</span></div><ol class="blocks">${topic.flow.map((label, index) => `<li><span class="block-index">${twoDigits(index + 1)}</span><span>${label}</span></li>`).join('')}</ol></section>`;
}

function conceptInfographic(topic, index, guide) {
  const name = topic.concepts[index][0];
  const asset = './infographics/' + topic.id + '-' + (index + 1);
  const revision = '?v=concept-scenes-v2';
  return `<figure class="concept-infographic">
    <figcaption><span>${icon('layers',17)} Illustrated worked example</span><span>${escape(guide.diagram.title)}</span></figcaption>
    <a class="infographic-image" href="${asset}.svg${revision}" target="_blank" rel="noopener" aria-label="Open full-size visual guide: ${escape(name)}">
      <picture>
        <source media="(max-width: 760px)" srcset="${asset}-mobile.svg${revision}">
        <img src="${asset}.svg${revision}" alt="${escape(guide.diagram.title)}. ${escape(guide.goal)}" loading="lazy" decoding="async">
      </picture>
    </a>
    <div class="infographic-actions">
      <a href="${asset}.svg${revision}" target="_blank" rel="noopener">${icon('external',15)} Open full size</a>
      <a href="${asset}.svg${revision}" download>Download SVG image</a>
      <a href="${asset}-mobile.svg${revision}" download>Download phone version</a>
    </div>
  </figure>`;
}

function prediction(topic, index) {
  const question = checkpoints[topic.id];
  if (question?.concept !== index+1) return '';
  return `<fieldset class="story-prediction"><legend>Predict what happens</legend>
    <p>${escape(question.question)}</p><div class="prediction-options">${question.choices.map((choice,n) =>
      `<button type="button" class="prediction-choice" data-choice="${n}" aria-pressed="false">${escape(choice)}</button>`
    ).join('')}</div>
    <p class="prediction-feedback" role="status" aria-live="polite"></p>
  </fieldset>`;
}

function storyPreview(topic, index, guide, model) {
  const base = `./films/${topic.id}-${index+1}`;
  return `<figure class="concept-figure story-preview" data-film-index="${index}">
    <figcaption><strong>${escape(guide.story)}</strong><span>${escape(guide.situation)}</span></figcaption>
    <div class="graph-poster">${filmFrame(topic,index,guide,model,0,{mobile:smallFilm.matches})}</div>
    <img class="story-animation" data-base="${base}" hidden alt="Animation of ${escape(guide.story)}. A step-by-step transcript follows.">
    <div class="figure-actions"><button type="button" class="preview-motion" aria-pressed="false">Play animation</button>
      <button type="button" class="watch-link" data-watch="${index}">${icon('play',14)} Explore step by step</button><a href="${base}.gif" download>Download GIF</a></div>
  </figure>
  <details class="worked-example"><summary>Read the steps for ${escape(guide.story)}</summary><ol>${guide.steps.map(step =>
    `<li><strong>${escape(step.title)}</strong><p>${escape(step.text)}</p><p class="step-result">${escape(step.result)}</p></li>`
  ).join('')}</ol><p><strong>What this shows</strong> ${escape(guide.takeaway)}</p></details>
  ${prediction(topic,index)}`;
}

function conceptExplanation(topic, explanation) {
  if (!illustratedTrack(topic.track)) return `<p>${escape(explanation)}</p>`;
  const labels = ['In simple terms', 'Example', 'Technical details'];
  return `<div class="concept-explanation">${explanation.split('\n\n').map((paragraph, i) =>
    `<p><strong class="concept-explanation-label">${escape(labels[i] || 'Further detail')}</strong>${escape(paragraph)}</p>`
  ).join('')}</div>`;
}

function lessonPage(topic) {
  const { track, module } = topic;
  const sequence = lessons.filter(item => item.track === track);
  const position = sequence.indexOf(topic);
  const previous = sequence[position - 1];
  const after = sequence[position + 1];
  const story = stories[topic.id];
  const reading = handbookNotes[topic.id];
  const introduction = `<div class="lesson-kicker"><span class="eyebrow">LESSON ${lessonNumber(topic)}</span>${difficulty(module.level)}</div>
    <h1>${topic.title}</h1><p class="lead">${escape(topic.intro)}</p>`;
  return `<div class="page lesson-page">
    <header class="story-intro lesson-copy">${introduction}
      <div class="jump-links"><a href="#example" data-anchor="example">${icon('code',15)} Edit &amp; run code</a>${story ? '<a href="#walkthrough" data-anchor="walkthrough">Guided animation</a>' : ''}<a href="#concepts" data-anchor="concepts">All concepts</a></div>
    </header>
    ${story ? walkthroughMarkup(topic) : diagram(topic)}
    <div id="lesson-playground"></div>
    ${track.id === 'cpp' ? coreAreas.filter(area => area.links.some(([,path])=>path.split('/')[0] === topic.id)).map(area =>
      `<a class="interview-entry" href="${labHref(area)}"><span>${icon(area.icon,18)} <strong>${escape(area.title)}</strong></span><span>Low-latency example ${icon('arrow',15)}</span></a>`).join('') : ''}
    ${reading ? `<aside class="handbook-note"><h2>From the C++ handbook</h2><p>${escape(reading[1])}</p><a href="https://github.com/thedeveloperyug/CPP-Notes/blob/ed82a3173bce66608df1f772e2b5d517a0c2ca3f/README.md#${chapterLinks[reading[0]]}">Read chapter ${reading[0]} in CPP-Notes ${icon('external',13)}</a></aside>` : ''}
    <div class="lesson-layout lesson-reading">
      <article class="lesson-copy">
        ${topic.id === 'threads' ? `<section class="thread-primer"><h2>What is a thread?</h2>
          <p>Opening the editor starts a <strong>process</strong>, a running instance of the program. A <strong>thread</strong> is one sequence of instructions inside it. Each thread keeps track of its own next instruction and active function calls. The threads can reach the same image through the process’s address space.</p>
          <p>For a large photo, divide the pixels into non-overlapping ranges. Two workers can shorten the edit on a multicore CPU. On a single core the scheduler can still give the toolbar a turn between pieces of background work. Creating and scheduling threads costs time, so a real editor would often reuse workers for many photos. Four pixels here make every write easy to follow.</p>
          </section>` : ''}
        <section class="concept-section ${illustratedTrack(track) ? 'cpp-visual-concepts' : ''}" id="concepts">
          <h2>Core concepts</h2>
          ${topic.concepts.map(([name, explanation], i) => {
            const film = illustratedTrack(track) ? illustratedConcept(topic,i) : null;
            const source=conceptProgram(topic,i);
            const exampleHref=topicHref(topic)+'/'+(i+1)+'/code';
            return `<div class="concept"><h3><a data-code-route href="${exampleHref}">${escape(name)}</a></h3>${conceptExplanation(topic, explanation)}
              ${film ? storyPreview(topic,i,film.guide,film.model) : ''}
              ${film ? conceptInfographic(topic,i,film.guide) : ''}
              <div class="concept-code-links"><a class="open-example" data-code-route href="${exampleHref}">${icon('code',15)} Edit &amp; run this concept</a></div>
              <details class="inline-source"><summary>Show C++ code</summary><pre><code>${highlight(source.code)}</code></pre></details>
            </div>`;
          }).join('')}
        </section>
        ${illustratedTrack(track) ? `<a class="interview-entry" href="#/${track.id}/interview/${track.id==='os'?topic.id+'-1':'lesson-'+topic.id}"><span>${icon('help',18)} Practice this lesson’s interview question${track.id==='os'?'s':''}</span>${icon('arrow',16)}</a>` :
          `<section class="practice" id="practice"><div class="practice-label">Interview question</div><h2>${escape(topic.question)}</h2><details><summary>Reveal answer</summary><p>${escape(topic.answer)}</p></details></section>`}
        ${topic.id === 'threads' ? '<p class="thread-sources">Further reading · <a href="https://man7.org/linux/man-pages/man7/pthreads.7.html">Linux thread memory</a> · <a href="https://eel.is/c++draft/thread.thread.member">C++ join semantics</a></p>' : ''}
        <div class="lesson-navigation">
          <button class="button primary complete-button" type="button" aria-pressed="${completed.has(topic.id)}">${icon('check', 18)}<span>${completed.has(topic.id) ? 'Completed' : 'Mark complete'}</span></button>
          <div>${previous ? `<a class="button quiet" href="${topicHref(previous)}" aria-label="Previous lesson: ${previous.title}">${icon('left', 17)} Previous</a>` : ''}
            ${after ? `<a class="button quiet" href="${topicHref(after)}" aria-label="Next lesson: ${after.title}">Next ${icon('arrow', 17)}</a>` : `<a class="button quiet" href="#/progress">Progress ${icon('arrow', 17)}</a>`}</div>
        </div>
      </article>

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

function showProgram(topic, index) {
  playground?.destroy();
  const program = index < 0 ? topic : conceptProgram(topic,index);
  activeProgram = program;
  const host = main.querySelector('#lesson-playground');
  const title = index < 0 ? topic.title : topic.concepts[index][0];
  host.innerHTML = playgroundMarkup(program,stories[topic.id], { topic,index,title });
  playground = mountPlayground(host.querySelector('#example'),program);
  host.querySelector('.example-select').onchange = event => {
    const next = Number(event.target.value);
    navigateToCode(topic,next);
  };
}

async function showTradingProgram(route) {
  const holder = main.querySelector('#trade-playground');
  try {
    const response = await fetch('./' + sourceFile(route.lab));
    if (!response.ok) throw new Error('Source unavailable');
    const code = await response.text();
    if (current !== route) return;
    activeProgram = { ...route.lab, code, threading: !!route.lab.threading };
    holder.innerHTML = playgroundMarkup(activeProgram);
    const section = holder.querySelector('#example');
    playground = mountPlayground(section, activeProgram);
    if (fieldNotes[route.lab.id]) mountCodeReading(main, fieldNotes[route.lab.id], code);
    if (route.showCode) { section.scrollIntoView(); section.focus({preventScroll:true}); }
    resumePendingRun();
  } catch {
    if (current !== route) return;
    holder.innerHTML = '<p role="alert">The C++ source could not load. <button class="button">Try again</button></p>';
    holder.querySelector('button').onclick = () => showTradingProgram(route);
  }
}

function codeHref(topic,index) {
  return topicHref(topic) + (index < 0 ? '' : '/' + (index+1)) + '/code';
}

function navigateToCode(topic,index) {
  const href=codeHref(topic,index);
  if (location.hash !== href) location.hash=href;
  else main.querySelector('#example')?.scrollIntoView();
}

function render({ focus = false } = {}) {
  walkthrough?.destroy();
  walkthrough = undefined;
  playground?.destroy();
  playground=undefined;
  activeProgram=undefined;
  current = readRoute();
  if (current.topic) {
    recent[current.track.id] = current.topic.id;
    persist();
  }
  renderSidebar();
  renderTopbar();
  switch (current.view) {
    case 'applications': main.innerHTML = applicationsPage(); break;
    case 'application': main.innerHTML = tradingLabPage(current.lab); break;
    case 'lesson': main.innerHTML = lessonPage(current.topic); break;
    case 'interview': main.innerHTML=interviewPage(current.track.id); break;
    case 'chapter': main.innerHTML = chapterPage(current.track, current.module); break;
    case 'progress': main.innerHTML = progress(); break;
    case 'lab': main.innerHTML = labPage(); break;
    case 'missing': main.innerHTML = '<div class="page"><h1>Lesson unavailable</h1><p>Find the topic in the curriculum.</p><a class="button primary" href="#/">Open overview</a></div>'; break;
    default: main.innerHTML = overview(current.track);
  }
  if (current.lab) {
    walkthrough = mountTradingWalk(main, current.lab);
    showTradingProgram(current);
  }
  if (current.topic) showProgram(current.topic,current.fullExample ? -1 : current.concept);
  if (current.topic && stories[current.topic.id]) {
    let initializing = true;
    walkthrough = mountWalkthrough(main.querySelector('#walkthrough'), current.topic, current.concept, index => {
      if (initializing) return;
      current.concept=index;
      current.fullExample=false;
      showProgram(current.topic,index);
      history.replaceState(null,'',topicHref(current.topic)+'/'+(index+1));
    });
    initializing = false;
  }
  document.title = `${current.lab?.title || current.topic?.title || current.module?.title || ({ applications: 'C++ Example Applications', interview: current.track.name+' Interview Preparation', lab: 'Visual Lab', progress: 'My Progress' }[current.view] ?? current.track.title)} · Interview Prep`;
  setMenu(false);
  if (current.showCode && !current.lab) main.querySelector('#example').scrollIntoView({ block:'start' });
  else window.scrollTo(0, 0);
  if (current.view === 'interview') mountInterview(main,current.questionId,current.track.id);
  if (focus) (current.showCode && !current.lab ? main.querySelector('#example') : main).focus({preventScroll:true});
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
  const entries=matched.slice(0,10).map(({topic})=>{
    const index=terms.length ? topic.concepts.findIndex(([name])=>terms.every(term=>name.toLowerCase().includes(term))) : -1;
    return { title:index<0?topic.title:topic.concepts[index][0], detail:topic.track.name+' / '+(index<0?topic.module.title:topic.title),
      href:index<0?topicHref(topic):codeHref(topic,index), icon:topic.track.icon };
  });
  if(terms.length) {
    const appMatches = tradingLabs.filter(lab =>
      terms.every(term => (lab.title+' '+lab.blurb+' '+lab.parts.flat().join(' ')).toLowerCase().includes(term)));
    appMatches.sort((a,b)=>Number(terms.every(t=>b.title.toLowerCase().includes(t)))-Number(terms.every(t=>a.title.toLowerCase().includes(t))));
    entries.unshift(...appMatches.slice(0,3).map(lab=>({title:lab.title,detail:'C++ Example Applications',href:labHref(lab),icon:lab.icon})));
    if (terms.every(t=>'c++ example applications trading engine'.includes(t)))
      entries.unshift({title:'C++ Example Applications',detail:'Trading systems and core interview areas',href:'#/cpp/applications',icon:'boxes'});
    if(terms.every(term=>'c++ interview preparation questions answers'.includes(term)))
      entries.unshift({title:'C++ Interview Preparation',detail:'Question bank',href:'#/cpp/interview',icon:'help'});
    if(terms.every(term=>'os operating systems interview preparation questions answers'.includes(term)))
      entries.unshift({title:'Operating Systems Interview Preparation',detail:'Question bank',href:'#/os/interview',icon:'help'});
    for(const [bank,trackId] of [[questions,'cpp'],[osQuestions,'os']])
      for(const q of bank.filter(q=>terms.every(term=>q.question.toLowerCase().includes(term))).slice(0,3))
        entries.push({title:q.question,detail:'Interview preparation / '+q.group,href:'#/'+trackId+'/interview/'+q.id,icon:'help'});
  }
  results.innerHTML=entries.map(item=>`<li><a href="${item.href}"><span>${icon(item.icon,18)}</span><span><strong>${escape(item.title)}</strong><small>${escape(item.detail)}</small></span>${icon('onward',16)}</a></li>`).join('') ||
    '<li class="empty-results">No matching lessons or questions.</li>';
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
  const codeLink = event.target.closest('a[data-code-route],a.guided-code-link');
  if (codeLink && codeLink.hash === location.hash) {
    event.preventDefault();
    main.querySelector('#example')?.focus({preventScroll:true});
    main.querySelector('#example')?.scrollIntoView({block:'start'});
  }
  const anchor = event.target.closest('[data-anchor]');
  if (anchor) {
    event.preventDefault();
    if (current.lab && anchor.dataset.anchor === 'example') {
      current.showCode = true;
      history.replaceState(null, '', labHref(current.lab) + '/code');
      if (!document.getElementById('example')) document.getElementById('trade-playground')?.scrollIntoView();
    }
    if (current.topic && anchor.dataset.anchor === 'example') history.replaceState(null, '', codeHref(current.topic,current.fullExample?-1:current.concept));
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
  const preview = event.target.closest('.preview-motion');
  if (preview) {
    const figure = preview.closest('figure');
    const active = preview.getAttribute('aria-pressed') === 'true';
    figure.querySelector('.graph-poster').hidden = !active;
    const image = figure.querySelector('.story-animation');
    if (!active) image.src = image.dataset.base + (smallFilm.matches ? '-mobile.svg' : '.svg');
    else image.removeAttribute('src');
    image.hidden = active;
    preview.setAttribute('aria-pressed', String(!active));
    preview.textContent = active ? 'Play animation' : 'Stop animation';
  }
  const choice = event.target.closest('.prediction-choice');
  if (choice && current.topic) {
    const quiz = checkpoints[current.topic.id];
    const panel = choice.closest('.story-prediction');
    const correct = Number(choice.dataset.choice) === quiz.answer;
    for (const option of panel.querySelectorAll('.prediction-choice')) {
      option.setAttribute('aria-pressed', String(option === choice));
      option.classList.toggle('correct-choice', option === choice && correct);
    }
    const feedback = panel.querySelector('.prediction-feedback');
    feedback.textContent = correct ? 'Correct. ' + quiz.why : 'Try again. ' + quiz.why;
  }
  const watch = event.target.closest('[data-watch]');
  if (watch && walkthrough) {
    walkthrough.chooseStory(Number(watch.dataset.watch));
    const player = document.querySelector('#walkthrough');
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: 'start' });
  }
});

smallFilm.addEventListener('change', () => {
  for (const figure of main.querySelectorAll('.story-preview')) {
    const index = Number(figure.dataset.filmIndex);
    const {guide,model} = illustratedConcept(current.topic,index);
    figure.querySelector('.graph-poster').innerHTML = filmFrame(current.topic,index,guide,model,0,{mobile:smallFilm.matches});
    const image = figure.querySelector('.story-animation');
    if (!image.hidden) image.src = image.dataset.base + (smallFilm.matches ? '-mobile.svg' : '.svg');
  }
});

window.addEventListener('hashchange', () => render({ focus: true }));
function resumePendingRun() {
  try {
    const pending = sessionStorage.getItem('interview-prep-run-after-reload');
    if (!pending) return;
    sessionStorage.removeItem('interview-prep-run-after-reload');
    if (pending === activeProgram?.id) {
      main.querySelector('#example').scrollIntoView();
      playground.run(true);
    }
  } catch {}
}
render();
if (!current.lab) resumePendingRun();
