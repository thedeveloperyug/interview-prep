import basic from './os-data/foundations.mjs';
import scheduling from './os-data/scheduling.mjs';
import memory from './os-data/memory.mjs';
import practical from './os-data/practical.mjs';
import { chapter, lesson } from './curriculum-format.mjs';
import { demo } from './examples/format.mjs';

// Each authored entry supplies its own explanation, analogy, process snapshots,
// small C++ example, and interview Q&A. The browser programs model OS behavior;
// only the examples explicitly using C++ thread primitives create actual threads.
export const osStories = {}, osBoards = {}, osPurposes = {}, osExamples = {}, osQuestions = [];
const commonHeaders = 'algorithm array cstdlib queue string vector';
const chapters = [...basic, ...scheduling, ...memory, ...practical];
const seen = new Set();

export const osChapters = chapters.map(([id, title, summary, level, icon, rows]) => chapter(
  id, title, summary, level, icon, rows.map(([lessonId, lessonTitle, setup, concepts]) => {
    if (seen.has(lessonId) || !lessonId.startsWith('os-')) throw new Error('Invalid OS lesson ID: '+lessonId);
    seen.add(lessonId);
    if (concepts.length < 3) throw new Error('Incomplete OS lesson: '+lessonId);
    const scenarios = [], boards = [], purposes = [], programs = [];
    for (const [i, entry] of concepts.entries()) {
      const [name, plain, analogy, technical, roles, steps, body, question, answer, headers = '', threading = false] = entry;
      const regions = roles.split('|');
      if (regions.length !== 3 || steps.length !== 3 ||
          [name, plain, analogy, technical, body, question, answer].some(value => typeof value !== 'string' || !value.trim())) {
        throw new Error('Incomplete OS concept: '+lessonId+'/'+i);
      }
      const frames = steps.map(([action, value, detail, snapshot]) => {
        if (!action || !value || !detail || typeof snapshot !== 'string') throw new Error('Missing OS step: '+lessonId+'/'+i);
        const frame = snapshot.split('|').map(region => region.trim() ? region.split(';').map(s => s.trim()) : []);
        if (frame.length !== regions.length) throw new Error('OS snapshot width: '+lessonId+'/'+i+' / '+snapshot);
        return frame;
      });
      scenarios.push({ title: name+' in action', analogy, steps: steps.map(([a,v,d])=>[a,v,d]) });
      boards.push({ regions, frames });
      purposes.push(analogy);
      const actual = threading === true;
      const note = actual
        ? 'This runnable C++ example uses real standard-library threads or synchronization primitives in the browser. It is not a kernel implementation. Try changing an input and rerun.'
        : 'This runnable C++ program is a simplified teaching simulation, not an actual kernel operation. Change the input and compare the console output with the process diagram.';
      const include = [...new Set((commonHeaders+' '+(headers || '')).trim().split(/\s+/))].join(' ');
      const program = demo(include, note, body, '', { threading: actual });
      programs.push(program);
      osQuestions.push({ id: lessonId+'-'+(i+1), group: title, question, answer, path: lessonId+'/'+(i+1) });
    }
    osStories[lessonId] = { title: lessonTitle+' in practice', setup, programNote: programs[0].note, scenes: scenarios };
    osBoards[lessonId] = boards;
    osPurposes[lessonId] = purposes;
    osExamples[lessonId] = programs.map((p,i)=>i===0 ? null : p);
    const first = concepts[0];
    return {
      ...lesson(lessonId, lessonTitle, setup, concepts.map(([n,p,a,t])=>[n,[p,a,t].join('\n\n')]),
        scenarios[0].steps.map(([action])=>action), programs[0].code, first[7], first[8], undefined, programs[0].threading),
      note: programs[0].note,
    };
  })
));
