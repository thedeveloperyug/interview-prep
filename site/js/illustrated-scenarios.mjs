import foundations from './illustrations/foundations.mjs';
import language from './illustrations/language.mjs';
import library from './illustrations/library.mjs';
import systems from './illustrations/systems.mjs';

const data = {...foundations,...language,...library,...systems};

// These are separate teaching stories, not copies of the executable examples.
// Keep the original animated walkthrough and program available for practice.
export function illustratedScenario(topic, index) {
  const entries = data[topic.id];
  const entry = entries?.[index];
  if (!entry || entries.length !== topic.concepts.length) throw new Error('Missing independent C++ illustration: '+topic.id+'/'+index);
  const [analogy, labels, ...rows] = entry;
  const regions = labels.split('|');
  const steps = [], frames = [];
  for (const row of rows) {
    // The first three fields are title, expression and explanation. The rest
    // of the row is the pipe-separated state of the three labelled participants.
    const [action,value,detail,...state] = row.split('|');
    const frame = state.map(s=>s.trim() ? s.split(';').map(token=>token.trim()) : []);
    if (!action || !value || !detail || frame.length !== regions.length) {
      throw new Error('Invalid illustration snapshot: '+topic.id+'/'+index+' / '+row);
    }
    steps.push([action,value,detail]); frames.push(frame);
  }
  if (regions.length !== 3 || steps.length < 3) throw new Error('Incomplete independent scenario: '+topic.id+'/'+index);
  return { scene:{title:analogy,steps}, model:{regions,frames}, analogy };
}
