import { osQuestions } from './os-curriculum.mjs';
import { lessons } from './curriculum.mjs';
import { handbookQuestions } from './handbook-questions.mjs';
import { escape, icon } from './ui.mjs';

const cpp = lessons.filter((topic) => topic.track.id === 'cpp');
const groups = new Map(Object.entries(handbookQuestions));
for (const topic of cpp) {
  const name = 'Lesson review · ' + topic.module.title;
  if (!groups.has(name)) groups.set(name, []);
  groups.get(name).push(['lesson-' + topic.id, topic.question, topic.answer, topic.id]);
}
export const questions = [...groups].flatMap(([group, rows]) =>
  rows.map(([id, question, answer, path]) => ({ id, group, question, answer, path })),
);
const inlineCode = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>');

function questionBank(trackId) {
  if (trackId === 'os') return { bank: osQuestions, groupNames: [...new Set(osQuestions.map(q=>q.group))], trackLessons: lessons.filter(t=>t.track.id==='os'), label:'Operating Systems' };
  return { bank: questions, groupNames:[...groups.keys()], trackLessons:cpp, label:'C++' };
}

export function interviewPage(trackId = 'cpp') {
  const {groupNames,label} = questionBank(trackId);
  const drills = trackId==='os' ? [['Round Robin','os-scheduling-algorithms/3'], ['Page replacement','os-virtual-memory/2'], ['Priority inversion','os-rtos/3']]
    : [['Binary search','interview-algorithms/1'], ['Breadth-first search','interview-algorithms/2'], ['LRU cache','interview-algorithms/3']];
  return `<div class="page interview-page"><div class="page-heading"><div><div class="eyebrow">${escape(label)}</div>
    <h1>${escape(label)} Interview Preparation</h1><p>Try answering aloud, reveal the explanation, then open a related example to test your reasoning.</p></div></div>
    <nav class="interview-drills" aria-label="Runnable interview drills">${drills
      .map(
        ([title, path]) =>
          `<a href="#/${trackId}/lesson/${path}/code">${icon('code', 16)} ${title} ${icon('arrow', 14)}</a>`,
      )
      .join('')}</nav>
    <div class="question-bar"><label>Find a question<input type="search" id="qa-search" placeholder="Search questions and answers"></label>
      <label>Topic<select id="qa-topic"><option value="">All topics</option>${groupNames.map((name) => `<option>${escape(name)}</option>`).join('')}</select></label></div>
    <p id="qa-count" role="status"></p><div id="qa-list"></div>
    ${trackId==='cpp' ? '<p class="handbook-credit">Includes the interview bank, exercises and design follow-ups from the <a href="https://github.com/thedeveloperyug/CPP-Notes">CPP-Notes handbook</a>.</p>' : '<p class="handbook-credit">OS questions are linked to their illustrated lesson and runnable C++ model.</p>'}</div>`;
}

export function mountInterview(host, initialId, trackId = 'cpp') {
  const {bank,groupNames,trackLessons} = questionBank(trackId);
  const input = host.querySelector('#qa-search'),
    select = host.querySelector('#qa-topic');
  function paint(selected) {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = bank.filter(
      (q) =>
        (!select.value || q.group === select.value) &&
        words.every((word) => (q.question + ' ' + q.answer + ' ' + q.group).toLowerCase().includes(word)),
    );
    const count = host.querySelector('#qa-count');
    count.textContent = `${matches.length} of ${bank.length} questions`;
    host.querySelector('#qa-list').innerHTML =
      groupNames
        .map((group) => {
          const rows = matches.filter((q) => q.group === group);
          if (!rows.length) return '';
          return `<section class="question-group"><h2>${escape(group)}</h2>${rows
            .map((q) => {
              const [topicId, number] = q.path.split('/');
              const topic = trackLessons.find((t) => t.id === topicId);
              const name = number ? topic.concepts[Number(number) - 1][0] : topic.title;
              return `<details class="interview-question" id="qa-${q.id}" ${q.id === selected ? 'open' : ''}>
          <summary>${inlineCode(q.question)} ${icon('down', 15)}</summary>
          <div class="interview-answer"><p>${inlineCode(q.answer)}</p><a href="#/${trackId}/lesson/${q.path}/code">${icon('code', 14)} ${escape(name)}</a></div></details>`;
            })
            .join('')}</section>`;
        })
        .join('') || '<p class="empty-results">No matching questions. Try a different term or topic.</p>';
  }
  input.oninput = () => paint();
  select.onchange = () => paint();
  paint(initialId);
  if (initialId) host.querySelector('#qa-' + CSS.escape(initialId))?.scrollIntoView({ block: 'center' });
}
