export function chapter(id, title, summary, level, icon, lessons) {
  return { id, title, summary, level, icon, lessons };
}

export function lesson(id, title, intro, concepts, flow, code, question, answer, visual, threading = false) {
  return { id, title, intro, concepts, flow, code, question, answer, visual, threading };
}

export function example(headers, program) {
  return headers.map(header => header === 'visualize.hpp' ? '#include "visualize.hpp"' : `#include <${header}>`).join('\n') + '\n\n' + program.trim();
}
