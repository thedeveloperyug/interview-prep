import { foundationsExplanations } from './explanations/foundations.mjs';
import { languageExplanations } from './explanations/language.mjs';
import { libraryExplanations } from './explanations/library.mjs';
import { systemsExplanations } from './explanations/systems.mjs';
import { appliedExplanations } from './explanations/applied.mjs';

const beginnerExplanations = {
  ...foundationsExplanations,
  ...languageExplanations,
  ...libraryExplanations,
  ...systemsExplanations,
  ...appliedExplanations,
};

export function chapter(id, title, summary, level, icon, lessons) {
  return { id, title, summary, level, icon, lessons };
}

export function lesson(id, title, intro, concepts, flow, code, question, answer, visual, threading = false) {
  // Keep the original technical note and concept ordering. Only C++ lessons have enrichment data.
  const additions = Object.hasOwn(beginnerExplanations, id) ? beginnerExplanations[id] : null;
  if (additions) {
    if (additions.length !== concepts.length) throw new Error('Concept explanation count mismatch: ' + id);
    concepts = concepts.map(([name, technical], index) => {
      const [expected, plain, worked] = additions[index];
      if (name !== expected || !plain.trim() || !worked.trim() || !technical.trim()) {
        throw new Error('Invalid concept explanation: ' + id + ' / ' + name);
      }
      return [name, [plain, worked, technical].join('\n\n')];
    });
  }
  return { id, title, intro, concepts, flow, code, question, answer, visual, threading };
}

export function example(headers, program) {
  return headers.map(header => header === 'visualize.hpp' ? '#include "visualize.hpp"' : `#include <${header}>`).join('\n') + '\n\n' + program.trim();
}
