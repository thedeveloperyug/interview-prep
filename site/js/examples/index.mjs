import { osExamples } from '../os-curriculum.mjs';
import { handbookExamples } from '../handbook-labs.mjs';
import foundations from './foundations.mjs';
import language from './language.mjs';
import library from './library.mjs';
import systems from './systems.mjs';
import other from './other-tracks.mjs';

export const examples = { ...foundations, ...language, ...library, ...systems, ...other, ...handbookExamples, ...osExamples };

export function conceptProgram(topic, index) {
  const entry = examples[topic.id][index];
  if (entry === undefined) throw new Error('Missing concept example in ' + topic.id);
  if (entry === null) return topic;
  return { id: topic.id + '--' + (index + 1), threading: false, ...entry };
}
