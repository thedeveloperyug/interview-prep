import { mkdirSync, writeFileSync } from 'node:fs';
import { validateFilms } from '../site/js/concept-films/index.mjs';
import { filmFile } from '../site/js/concept-films/render.mjs';

import checkpoints from '../site/js/concept-films/checkpoints.mjs';
import terms from '../site/js/concept-films/lesson-terms.mjs';

export function buildTrackFilms(lessons) {
  const topics = lessons.filter((t) => ['cpp', 'os'].includes(t.track.id));
  const catalog = validateFilms(topics);
  for (const topic of topics) {
    const quiz = checkpoints[topic.id];
    if (
      !quiz?.question ||
      !quiz.why ||
      !Number.isInteger(quiz.concept) ||
      !topic.concepts[quiz.concept - 1] ||
      !Number.isInteger(quiz.answer) ||
      quiz.choices?.length !== 3 ||
      !quiz.choices[quiz.answer] ||
      new Set(quiz.choices).size !== 3 ||
      !terms[topic.id]?.length
    ) {
      throw new Error('Incomplete beginner lesson: ' + topic.id);
    }
  }
  mkdirSync('dist/films', { recursive: true });
  for (const { topic, index, guide, model } of catalog) {
    const path = 'dist/films/' + topic.id + '-' + (index + 1);
    writeFileSync(path + '.svg', filmFile(topic, index, guide, model));
    writeFileSync(path + '-mobile.svg', filmFile(topic, index, guide, model, true));
  }
  console.log('Built ' + catalog.length + ' illustrated concept animations in desktop and mobile sizes.');
}
