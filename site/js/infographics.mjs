// Static, resolution-independent teaching images. All text and states come from
// the authored curriculum, walkthrough boards, and the corresponding runnable code.
import { escape } from './ui.mjs';
import { stories } from './stories/index.mjs';
import { boards } from './stories/boards.mjs';
import { purposes } from './stories/purposes.mjs';
import { threadFrames } from './stories/photo.mjs';
import { conceptProgram } from './examples/index.mjs';

const ink = '#172b46', muted = '#465b76', navy = '#143768';
const colors = [
  { fill: '#e8f3ff', stroke: '#8db9e8', ink: '#17579e' },
  { fill: '#f0ebff', stroke: '#b4a2e8', ink: '#59419b' },
  { fill: '#e5f5ed', stroke: '#91cbb0', ink: '#166842' },
  { fill: '#fff2d9', stroke: '#e0bb72', ink: '#875619' },
];

const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
// Conservative width estimate for proportional and monospaced SVG text. Break
// long tokens as well as words so identifiers fit on narrow phone illustrations.
function wrap(value, max, size, mono = false) {
  const measure = text => Array.from(text).reduce((n, c) => n + (mono ? .66 : /[MW@%#]/.test(c) ? .95 : /[ilI.,'!:| ]/.test(c) ? .36 : .64) * size, 0);
  const result = [];
  let line = '';
  for (let word of clean(value).split(' ')) {
    if (!word) continue;
    if (line && measure(line + ' ' + word) > max) { result.push(line); line = ''; }
    while (measure(word) > max) {
      let cut = 1;
      while (cut < word.length && measure(word.slice(0, cut + 1)) <= max) cut++;
      result.push(word.slice(0, cut));
      word = word.slice(cut);
    }
    if (word) line += (line ? ' ' : '') + word;
  }
  if (line) result.push(line);
  return result.length ? result : ['—'];
}

function textLines(lines, x, y, size = 20, color = ink, weight = 500, mono = false, leading = Math.ceil(size * 1.35)) {
  return lines.map((line, i) => '<text x="' + x + '" y="' + (y + i * leading) +
    '" font-size="' + size + '" font-weight="' + weight + '" fill="' + color +
    '"' + (mono ? ' font-family="monospace" xml:space="preserve"' : '') + '>' +
    escape(line) + '</text>').join('');
}
const box = (x, y, w, h, fill, stroke = 'none', r = 13) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r +
  '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>';
function arrow(x, y, vertical = true, color = '#7193b7') {
  const path = vertical ? 'M0 0v17m-6-6 6 6 6-6' : 'M0 0h17m-6-6 6 6-6 6';
  return '<g transform="translate(' + x + ' ' + y + ')"><path d="' + path +
    '" fill="none" stroke="' + color + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>';
}

// Small drawn pictograms; no external fonts, stock images or icon dependencies.
function symbol(label, x, y, color, scale = 1) {
  const name = label.toLowerCase();
  let drawing;
  if (/mutex|lock|permit|semaphore|guard|gate/.test(name)) {
    drawing = '<rect x="6" y="12" width="20" height="16" rx="4"/><path d="M10 12V8a6 6 0 0 1 12 0v4m-6 7v3"/>';
  } else if (/queue|buffer|array|vector|heap|memory|stack|list|storage|bucket|cache|pixel|slot/.test(name)) {
    drawing = '<rect x="2" y="8" width="28" height="16" rx="3"/><path d="M11 8v16m10-16v16"/><rect x="4" y="11" width="5" height="10" rx="1" fill="currentColor" stroke="none"/>';
  } else if (/thread|worker|consumer|producer|caller|core|owner|team|reader|writer|process|user|player/.test(name)) {
    drawing = '<circle cx="16" cy="8" r="5"/><path d="M5 27v-3a11 11 0 0 1 22 0v3zM16 19v8"/>';
  } else if (/wait|notify|signal|event|condition|flag|latch|barrier|future/.test(name)) {
    drawing = '<path d="M6 23h20l-3-5v-5a7 7 0 0 0-14 0v5zM13 27a3 3 0 0 0 6 0M16 3v3"/>';
  } else if (/source|file|header|record|code|compiler|link|module|program|target|instruction/.test(name)) {
    drawing = '<path d="M7 3h13l5 5v21H7zM20 3v6h5M14 14l-4 4 4 4m4-8 4 4-4 4"/>';
  } else if (/check|test|compare|predicate|decision|result|output|status|finding/.test(name)) {
    drawing = '<circle cx="16" cy="16" r="12"/><path d="m10 16 4 4 8-9"/>';
  } else if (/pointer|reference|address|iterator|position|index|handle/.test(name)) {
    drawing = '<circle cx="6" cy="16" r="3"/><path d="M9 16h19m-7-6 7 6-7 6"/>';
  } else {
    drawing = '<rect x="4" y="4" width="24" height="24" rx="5"/><path d="M10 11h12m-12 5h12m-12 5h7"/>';
  }
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale +
    ')" color="' + color + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + drawing + '</g>';
}

// The supplied reference asks for the whole waiting/notifying process, rather
// than a three-box summary. Use an explicit, correct example interleaving.
const communication = {
  title: 'How a producer wakes a waiting consumer',
  analogy: 'Imagine a chef (producer), a food counter (shared queue), a waiter (consumer), a key (mutex) and a bell (condition variable). The waiter sleeps when no order is ready; the chef puts food on the counter and rings the bell.',
  regions: ['Consumer thread', 'Shared queue / mutex', 'Producer thread'],
  steps: [
    ['Consumer locks and checks', 'queue.empty() == true', 'The consumer owns the mutex and checks the queue. There is no work, so it cannot take a job.'],
    ['Consumer waits', 'cv.wait(lock, predicate)', 'The predicate is false. Waiting releases the mutex and blocks the consumer, allowing the producer to acquire it.'],
    ['Producer acquires the mutex', 'lock mutex', 'The producer now has exclusive access to the queue. The consumer is still waiting.'],
    ['Producer adds work', 'queue.push(42)', 'With the mutex held, the producer places a new job in the shared queue. The condition is now true.'],
    ['Producer unlocks and notifies', 'cv.notify_one()', 'The producer releases the mutex and notifies one waiter. The notification is a signal, not the data itself.'],
    ['Consumer wakes and checks again', 'relock → !queue.empty()', 'The consumer reacquires the mutex before testing the predicate. If it is false, including after a spurious wakeup, it waits again.'],
    ['Consumer takes the job', 'front() → pop() → unlock', 'With the predicate true, the consumer removes job 42 under the mutex, releases the lock, and can process its own job outside the critical section.'],
  ],
  frames: [
    [['Running', 'Owns mutex'], ['Empty', 'Locked: consumer'], ['Not yet adding']],
    [['Waiting / blocked'], ['Empty', 'Mutex unlocked'], ['Can acquire mutex']],
    [['Waiting / blocked'], ['Empty', 'Locked: producer'], ['Running', 'Owns mutex']],
    [['Waiting / blocked'], ['Job 42', 'Locked: producer'], ['Adds job 42']],
    [['Eligible to wake'], ['Job 42', 'Mutex unlocked'], ['Unlocked', 'Sends notification']],
    [['Running', 'Rechecks predicate'], ['Job 42', 'Locked: consumer'], ['Continues']],
    [['Processes job 42'], ['Empty', 'Mutex unlocked'], ['Continues']],
  ],
};

function teachingModel(topic, index) {
  const story = stories[topic.id], scene = story?.scenes[index], model = boards[topic.id]?.[index];
  if (!scene) throw new Error('Missing infographic scenario: ' + topic.id + '/' + index);
  if (topic.id === 'communication' && index === 0) return {
    scene: { title: communication.title, steps: communication.steps },
    model: { regions: communication.regions, frames: communication.frames },
    analogy: communication.analogy,
  };
  if (topic.id === 'threads' && index === 0) return {
    scene, analogy: story.setup,
    model: { regions: ['Main thread', 'Worker A', 'Worker B', 'Shared pixels'],
      frames: threadFrames.map(f => [[f.main], [f.workers[0], f.locals[0]], [f.workers[1], f.locals[1]], f.pixels.map(String)]) },
  };
  if (!model) throw new Error('Missing infographic states: ' + topic.id + '/' + index);
  return { scene, model, analogy: story.setup };
}

function excerpt(code, conditionVariable) {
  const lines = code.split('\n');
  const body = lines.findIndex(line => /^\s*int main\(\)/.test(line));
  if (body < 0) throw new Error('No main in infographic example');
  const content = lines.slice(body + 1, -1);
  let selected;
  if (conditionVariable) {
    // Exact lines from the ready-flag demo, not a fabricated queue program.
    const pick = pattern => lines.find(line => pattern.test(line));
    selected = [
      '// Shared state',
      pick(/std::mutex gate;/), pick(/std::condition_variable ready_event;/), pick(/bool ready = false;/),
      '// Producer thread (inside its lambda)',
      pick(/std::lock_guard lock\(gate\);/), pick(/^\s*ready = true;/),
      '// ... guard leaves scope and unlocks ...',
      pick(/ready_event\.notify_one\(\);/),
      '// Consumer thread (main)',
      pick(/std::unique_lock lock\(gate\);/), pick(/ready_event\.wait\(/), pick(/lock\.unlock\(\);/),
    ];
    if (selected.some(line => !line)) throw new Error('Update condition-variable infographic code excerpt');
  } else if (content.length <= 10) {
    selected = content;
  } else {
    selected = [...content.slice(0, 5), '    // ...', ...content.slice(-4)];
  }
  // If the main is tiny, include a few definition lines where relevant.
  if (!conditionVariable && content.length <= 4 && body > 3) {
    const definitions = lines.slice(0, body).filter(line => line.trim() && !line.startsWith('#'));
    if (definitions.length) selected = [...definitions.slice(0, Math.max(1, 8 - content.length)), '    // ... main body ...', ...content];
  }
  return selected.filter(line => line.trim()).map(line => line.trimEnd());
}

export function infographicSvg(topic, index, portrait = false) {
  const [name, explanation] = topic.concepts[index];
  const [plain, worked, technical] = explanation.split('\n\n');
  const { scene, model, analogy } = teachingModel(topic, index);
  const useCase = purposes[topic.id]?.[index];
  const program = conceptProgram(topic, index);
  const programNote = program.note || stories[topic.id].programNote;
  if (!plain || !worked || !technical || !useCase || !programNote || !program.code ||
      model.frames.length !== scene.steps.length || !model.regions.length ||
      model.frames.some(frame => frame.length !== model.regions.length)) {
    throw new Error('Incomplete infographic: ' + topic.id + '/' + index);
  }

  const width = portrait ? 560 : 1120, edge = 22, inner = width - edge * 2, gap = 16;
  const bodySize = portrait ? 21 : 20;
  const lineH = Math.ceil(bodySize * 1.36);
  let y = edge, content = '';
  const add = fragment => { content += fragment; };

  function paragraphPanel(title, text, x, top, w, theme, minHeight = 0) {
    const titleLines = wrap(title, w - 70, 22);
    const textStart = 21 + titleLines.length * 29 + 14;
    const lines = wrap(text, w - 38, bodySize);
    const h = Math.max(minHeight, textStart + lines.length * lineH + 20);
    return { h, markup: box(x, top, w, h, theme.fill, theme.stroke) +
      symbol(title, x + 16, top + 12, theme.ink, .9) +
      textLines(titleLines, x + 56, top + 34, 22, theme.ink, 750) +
      textLines(lines, x + 19, top + textStart, bodySize, ink, 450, false, lineH) };
  }

  // Header
  const headings = wrap(name, inner - 44, portrait ? 31 : 35);
  const titleSize = portrait ? 31 : 35;
  const kickerSize = portrait ? 15 : 17;
  const kicker = wrap(topic.module.title + ' · C++ VISUAL GUIDE', inner - 44, kickerSize);
  const headerExtra = (kicker.length - 1) * 22;
  const headerH = 64 + headerExtra + headings.length * (titleSize + 9);
  add(box(edge, y, inner, headerH, navy));
  add(textLines(kicker, edge + 22, y + 29, kickerSize, '#c4ddf7', 650, false, 22));
  add(textLines(headings, edge + 22, y + 65 + headerExtra, titleSize, '#ffffff', 750, false, titleSize + 9));
  y += headerH + gap;

  const intro = 'What is it?';
  const analogyTitle = 'Real-world example';
  if (portrait) {
    const a = paragraphPanel(intro, plain, edge, y, inner, colors[0]); add(a.markup); y += a.h + gap;
    const b = paragraphPanel(analogyTitle, analogy + ' ' + useCase, edge, y, inner, colors[3]); add(b.markup); y += b.h + gap;
  } else {
    const half = (inner - gap) / 2;
    const a = paragraphPanel(intro, plain, edge, y, half, colors[0]);
    const b = paragraphPanel(analogyTitle, analogy + ' ' + useCase, edge + half + gap, y, half, colors[3]);
    const h = Math.max(a.h, b.h);
    add(paragraphPanel(intro, plain, edge, y, half, colors[0], h).markup);
    add(paragraphPanel(analogyTitle, analogy + ' ' + useCase, edge + half + gap, y, half, colors[3], h).markup);
    y += h + gap;
  }

  // Each row shows one real operation, its narration, and the current values
  // of every named participant/region. Color stays consistent across steps.
  const section = wrap('Process flow · ' + scene.title, inner - 36, portrait ? 24 : 27);
  const sectionH = section.length * 35 + 45;
  add(box(edge, y, inner, sectionH, '#e0eaf8', '#aec4e1'));
  add(textLines(section, edge + 18, y + 30, portrait ? 24 : 27, navy, 750, false, 35));
  add(textLines(['Read top to bottom · one illustrative execution'], edge + 18, y + sectionH - 14, portrait ? 16 : 18, muted, 550));
  y += sectionH + gap;

  for (const [i, [action, value, detail]] of scene.steps.entries()) {
    const rowX = edge, rowY = y, left = rowX + 18;
    const descW = portrait ? inner - 36 : Math.round(inner * .39) - 28;
    const stateX = portrait ? left : rowX + Math.round(inner * .39) + 10;
    const stateW = portrait ? inner - 36 : rowX + inner - 18 - stateX;
    const actionLines = wrap(action, descW - 52, 24);
    const valueLines = wrap(value, descW - 20, 18, true);
    const details = wrap(detail, descW, bodySize);
    const valueY = rowY + 26 + actionLines.length * 31;
    const detailY = valueY + 19 + valueLines.length * 24 + 13;
    const descBottom = detailY + details.length * lineH - lineH + 22;
    const columns = portrait ? Math.min(2, model.regions.length) : model.regions.length;
    const cellGap = 9, cellW = (stateW - (columns - 1) * cellGap) / columns;
    const cells = model.regions.map((region, n) => {
      const theme = colors[n % colors.length];
      const labelLines = wrap(region, cellW - 18, 17);
      const values = model.frames[i][n] || [];
      const tokenGroups = (values.length ? values : ['—']).map(token => wrap(token, cellW - 38, 17));
      const tokensY = 34 + labelLines.length * 22;
      const h = tokensY + tokenGroups.reduce((sum, group) => sum + group.length * 23 + 12, 0) + 10;
      return { theme, labelLines, tokenGroups, tokensY, h, region, changed: i === 0 || JSON.stringify(values) !== JSON.stringify(model.frames[i - 1][n]) };
    });
    const groups = [];
    for (let n = 0; n < cells.length; n += columns) groups.push(cells.slice(n, n + columns));
    const stateTop = portrait ? descBottom + 10 : rowY + 16;
    let stateBottom = stateTop + 23;
    const stateMarkup = [];
    stateMarkup.push(textLines(['STATE AFTER THIS STEP · strong border = changed'], stateX, stateTop + 12, 14, muted, 750));
    for (const group of groups) {
      const h = Math.max(...group.map(cell => cell.h));
      for (const [n, cell] of group.entries()) {
        const x = stateX + n * (cellW + cellGap), t = cell.theme;
        stateMarkup.push(box(x, stateBottom, cellW, h, t.fill, cell.changed ? t.ink : t.stroke, 10));
        if (cell.changed) stateMarkup.push(box(x + 1, stateBottom + 9, 4, h - 18, t.ink, 'none', 2));
        stateMarkup.push(symbol(cell.region, x + 10, stateBottom + 7, t.ink, .77));
        stateMarkup.push(textLines(cell.labelLines, x + 9, stateBottom + 41, 17, t.ink, 700, false, 22));
        let tokenTop = stateBottom + cell.tokensY;
        for (const group of cell.tokenGroups) {
          const tokenHeight = group.length * 23 + 6;
          stateMarkup.push(box(x + 9, tokenTop, cellW - 18, tokenHeight, '#ffffff', t.stroke, 6));
          stateMarkup.push(textLines(group, x + 17, tokenTop + 20, 17, ink, 600, false, 23));
          tokenTop += tokenHeight + 6;
        }
      }
      stateBottom += h + cellGap;
    }
    const rowH = Math.max(descBottom, stateBottom) - rowY + 10;
    add(box(rowX, rowY, inner, rowH, '#ffffff', '#bdcee1'));
    add('<circle cx="' + (left + 18) + '" cy="' + (rowY + 30) + '" r="18" fill="#2464aa"/>');
    add('<text x="' + (left + 18) + '" y="' + (rowY + 37) + '" fill="#ffffff" text-anchor="middle" font-size="21" font-weight="750">' + (i + 1) + '</text>');
    add(textLines(actionLines, left + 46, rowY + 37, 24, navy, 750, false, 31));
    add(box(left, valueY + 2, descW, valueLines.length * 24 + 11, '#edf4fc', '#c7d9ee', 7));
    add(textLines(valueLines, left + 10, valueY + 22, 18, '#245a93', 650, true, 24));
    add(textLines(details, left, detailY, bodySize, ink, 450, false, lineH));
    add(stateMarkup.join(''));
    y += rowH;
    if (i < scene.steps.length - 1) { add(arrow(edge + inner / 2, y + 3)); y += 24; }
  }

  y += gap;
  const key = paragraphPanel('Key takeaway', technical, edge, y, inner, colors[2]);
  add(key.markup); y += key.h + gap;

  // Show the practical example separately from the illustrative scenario.
  // The full, executable original remains in the adjacent website code panel.
  const codeHeader = wrap('C++ example · selected lines from the runnable program', inner - 40, portrait ? 22 : 25);
  const charsPerLine = Math.floor((inner - 46) / (18 * .66));
  const codeRows = excerpt(program.code, topic.id === 'communication' && index === 0)
    .flatMap(line => {
      const chunks = [];
      for (let start = 0; start < line.length; start += charsPerLine) chunks.push(line.slice(start, start + charsPerLine));
      return chunks;
    });
  const noteText = (topic.id === 'communication' && index === 0
    ? 'The diagram uses a queue to explain the idea. The runnable example uses a boolean ready flag with the same synchronization pattern. '
    : 'The visual scenario illustrates the mechanism; the runnable program is its small C++ demonstration. ') + programNote;
  const noteRows = wrap(noteText, inner - 40, bodySize);
  const codeY = y + 31 + codeHeader.length * 33;
  const codeH = codeRows.length * 24 + 29;
  const noteY = codeY + codeH + 26;
  const totalH = noteY + noteRows.length * lineH - y + 8;
  add(box(edge, y, inner, totalH, '#eef2f8', '#becde0'));
  add(textLines(codeHeader, edge + 20, y + 32, portrait ? 22 : 25, navy, 750, false, 33));
  add(box(edge + 14, codeY, inner - 28, codeH, '#172b46', 'none', 10));
  add(textLines(codeRows, edge + 23, codeY + 25, 18, '#e8f0ff', 500, true, 24));
  add(textLines(noteRows, edge + 20, noteY, bodySize, muted, 450, false, lineH));
  y += totalH + gap;

  // Keep a second concrete example, independently labelled, for topics where
  // the prose example uses different input from the runnable exercise.
  const example = paragraphPanel('Another way to understand it', worked, edge, y, inner, colors[0]);
  add(example.markup); y += example.h + edge;

  const desc = [plain, analogy, 'Participants: ' + model.regions.join(', ') + '.',
    ...scene.steps.map(([a, v, d], i) => a + ': ' + v + '. ' + d + ' State: ' +
      model.regions.map((region, n) => region + ': ' + (model.frames[i][n].join(', ') || 'empty or not applicable')).join('; ') + '.'),
    technical, 'Runnable example: ' + noteText, worked].join(' ');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + y +
    '" viewBox="0 0 ' + width + ' ' + y + '" role="img" aria-labelledby="title desc" font-family="Arial, sans-serif">' +
    '<title id="title">' + escape(name + ' — beginner visual guide') + '</title><desc id="desc">' + escape(desc) +
    '</desc>' + box(0, 0, width, y, '#f6f9fd', 'none', 18) + content + '</svg>';
}
