import foundations from './foundations.mjs';
import systems from './systems.mjs';
import os from './os.mjs';
import { visualGuide } from '../visual-guides/index.mjs';

const models = { ...foundations, ...systems, ...os };
const kinds = new Set([
  'desks',
  'shelves',
  'queue',
  'ledger',
  'signal',
  'clock',
  'gate',
  'workbench',
  'map',
]);

export function illustratedConcept(topic, index) {
  const key = topic.id + '/' + (index + 1);
  const model = models[key];
  const guide = visualGuide(topic, index);
  if (!model) throw new Error('Missing animation: ' + key);
  return { model, guide };
}

export function validateFilms(topics) {
  const catalog = topics.flatMap((topic) =>
    topic.concepts.map((_, index) => {
      const { guide, model } = illustratedConcept(topic, index);
      const slot = (n) => Number.isInteger(n) && n >= 0 && n < 3;
      const trio = (list) => list?.length === 3 && list.every((s) => typeof s === 'string' && s.trim());
      if (
        !kinds.has(model.kind) ||
        !trio(model.labels) ||
        model.frames.length !== guide.steps.length ||
        model.frames.some(
          (f) =>
            !slot(f.focus) || !(f.from === null || slot(f.from)) || !trio(f.values) || !f.token?.trim(),
        )
      ) {
        throw new Error('Incomplete illustrated action in ' + topic.id + '/' + (index + 1));
      }
      return { topic, index, guide, model };
    }),
  );
  if (catalog.length !== Object.keys(models).length) throw new Error('Film and curriculum counts disagree');
  return catalog;
}
