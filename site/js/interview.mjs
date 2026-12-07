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

export function interviewPage() {
  return `<div class="page interview-page"><div class="page-heading"><div><div class="eyebrow">C++</div>
    <h1>C++ Interview Preparation</h1><p>Try answering aloud, reveal the explanation, then open a related example to test your reasoning.</p></div></div>
    <nav class="interview-drills" aria-label="Runnable interview drills">${[
      ['Binary search', 1],
      ['Breadth-first search', 2],
      ['LRU cache', 3],
    ]
      .map(
        ([title, i]) =>
          `<a href="#/cpp/lesson/interview-algorithms/${i}/code">${icon('code', 16)} ${title} ${icon('arrow', 14)}</a>`,
      )
      .join('')}</nav>
    <div class="question-bar"><label>Find a question<input type="search" id="qa-search" placeholder="Search questions and answers"></label>
      <label>Topic<select id="qa-topic"><option value="">All topics</option>${[...groups.keys()].map((name) => `<option>${escape(name)}</option>`).join('')}</select></label></div>
    <p id="qa-count" role="status"></p><div id="qa-list"></div>
    <p class="handbook-credit">Includes the interview bank, exercises and design follow-ups from the <a href="https://github.com/thedeveloperyug/CPP-Notes">CPP-Notes handbook</a>.</p></div>`;
}

export function mountInterview(host, initialId) {
  const input = host.querySelector('#qa-search'),
    select = host.querySelector('#qa-topic');
  function paint(selected) {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = questions.filter(
      (q) =>
        (!select.value || q.group === select.value) &&
        words.every((word) => (q.question + ' ' + q.answer + ' ' + q.group).toLowerCase().includes(word)),
    );
    const count = host.querySelector('#qa-count');
    count.textContent = `${matches.length} of ${questions.length} questions`;
    host.querySelector('#qa-list').innerHTML =
      [...groups.keys()]
        .map((group) => {
          const rows = matches.filter((q) => q.group === group);
          if (!rows.length) return '';
          return `<section class="question-group"><h2>${escape(group)}</h2>${rows
            .map((q) => {
              const [topicId, number] = q.path.split('/');
              const topic = cpp.find((t) => t.id === topicId);
              const name = number ? topic.concepts[Number(number) - 1][0] : topic.title;
              return `<details class="interview-question" id="qa-${q.id}" ${q.id === selected ? 'open' : ''}>
          <summary>${inlineCode(q.question)} ${icon('down', 15)}</summary>
          <div class="interview-answer"><p>${inlineCode(q.answer)}</p><a href="#/cpp/lesson/${q.path}/code">${icon('code', 14)} ${escape(name)}</a></div></details>`;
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
