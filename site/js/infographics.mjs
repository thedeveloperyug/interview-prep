// Each image tells its own worked story. It never reads the animation's scenes,
// state boards or runnable-program excerpts. Exact technical diagrams use SVG.
import { escape } from './ui.mjs';
import { visualGuide, guideRevision } from './visual-guides/index.mjs';
import { renderDiagram } from './visual-guides/diagrams.mjs';
import { palette, ink, muted, navy, wrap, text, rect, circle, group, pathArrow, icon, defs, measure } from './visual-guides/drawing.mjs';

// Wrap at C++ token boundaries. Never turn an identifier or string literal into
// invalid code just to fit a narrow image. Comments retain their comment prefix.
function codeRows(code, width, size) {
  const rows = [];
  for (const original of code.split('\n')) {
    if (original.trimStart().startsWith('//')) {
      rows.push(...wrap(original.trimStart().slice(2), width - measure('// ', size, true), size, true).map(line => ({ line: '// ' + line, size })));
      continue;
    }
    let line = original.trimEnd();
    while (measure(line, size, true) > width) {
      let quote = '', escaped = false, last = 0;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = ''; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === '/' && line[i + 1] === '/') break;
        else if (/\s|[;,(){}]/.test(c) && line.slice(0, i + 1).trim() && measure(line.slice(0, i + 1), size, true) <= width) last = i + 1;
      }
      if (!last) break;
      rows.push({ line: line.slice(0, last).trimEnd(), size }); line = '  ' + line.slice(last).trimStart();
    }
    const fitted = Math.min(size, Math.floor(size * width / Math.max(1, measure(line, size, true))));
    rows.push({ line, size: fitted });
  }
  return rows;
}

const layoutNames = {
  sequence: 'Follow the messages in time order', timeline: 'Follow the intervals on the time scale',
  memory: 'Follow the addresses, values and ownership arrows', tree: 'Follow the branches from the root',
  flow: 'Follow each arrow and decision', compare: 'Trace both cases and compare their results',
  cycle: 'Follow the cycle and its stopping condition', pipeline: 'Follow the input through each transformation',
  structure: 'Follow the connections between the labeled parts',
};

export function infographicSvg(topic, index, portrait = false) {
  const [name, explanation] = topic.concepts[index], plain = explanation.split('\n\n')[0];
  const g = visualGuide(topic, index), width = portrait ? 560 : 1120;
  const edge = portrait ? 19 : 24, inner = width - edge * 2, gap = 18;
  const bodySize = portrait ? 25 : 22, leading = portrait ? 34 : 30;
  let y = edge, svg = '';
  const put = fragment => { svg += fragment; };

  function panel(title, content, w, theme, options = {}) {
    const titleSize = options.titleSize || (portrait ? 26 : 24);
    const titles = wrap(title, w - 42, titleSize), lines = wrap(content, w - 42, options.size || bodySize);
    const textY = 29 + titles.length * (titleSize + 8) + 8;
    const h = textY + lines.length * (options.leading || leading) + 15;
    const markup = rect(0, 0, w, h, theme.pale, theme.line, 16) +
      text(titles, 21, 32, titleSize, theme.ink, 800, { leading: titleSize + 8 }) +
      text(lines, 21, textY + (options.size || bodySize) - 5, options.size || bodySize, ink, 500, { leading: options.leading || leading });
    return { markup, height: h };
  }

  function steps(w, columns = 1) {
    const cw = (w - (columns - 1) * 20) / columns, layouts = g.steps.map((s, i) => {
      const titles = wrap(s.title, cw - 78, portrait ? 25 : 23);
      const lines = wrap(s.text, cw - 38, portrait ? 24 : 21);
      const results = wrap(s.result, cw - 58, portrait ? 23 : 20);
      const titleH = Math.max(42, titles.length * 31 + 9), textH = lines.length * (portrait ? 33 : 29);
      const resultH = results.length * 28 + 19, h = 20 + titleH + textH + resultH + 35;
      return { s, i, titles, lines, results, titleH, textH, resultH, h };
    });
    let yy = 0, markup = '';
    for (let row = 0; row < Math.ceil(layouts.length / columns); row++) {
      const items = layouts.slice(row * columns, (row + 1) * columns), rh = Math.max(...items.map(a => a.h));
      items.forEach((a, col) => {
        const x = col * (cw + 20), t = palette[a.i % palette.length];
        markup += rect(x, yy, cw, rh, '#fff', '#ccdae9', 13) + rect(x, yy, 5, rh, t.ink, 'none', 2);
        markup += circle(x + 27, yy + 31, 17, t.ink) + text(a.i + 1, x + 27, yy + 38, 21, '#fff', 800, { anchor: 'middle' });
        markup += text(a.titles, x + 55, yy + 36, portrait ? 25 : 23, navy, 800, { leading: 31 });
        markup += text(a.lines, x + 19, yy + 20 + a.titleH + 20, portrait ? 24 : 21, ink, 500, { leading: portrait ? 33 : 29 });
        const ry = yy + rh - a.resultH - 13;
        markup += rect(x + 13, ry, cw - 26, a.resultH, t.pale, 'none', 9);
        markup += text(a.results, x + 28, ry + 26, portrait ? 23 : 20, t.ink, 750, { leading: 28 });
      });
      yy += rh;
      if (row < Math.ceil(layouts.length / columns) - 1) {
        if (columns === 1) markup += pathArrow(`M${cw / 2} ${yy + 4}v20`, navy);
        yy += 31;
      }
    }
    return { markup, height: yy };
  }

  function diagram(w) {
    const size = portrait ? 26 : 25, titles = wrap(g.diagram.title, w - 40, size);
    const helper = wrap(layoutNames[g.diagram.kind], w - 40, portrait ? 20 : 18);
    const contentY = 31 + titles.length * 33 + helper.length * 26 + 22;
    const body = renderDiagram(g.diagram, w - 38, portrait), h = contentY + body.height + 21;
    return { height: h, markup: rect(0, 0, w, h, '#fff', '#bbcee3', 16) +
      text(titles, 20, 34, size, navy, 800, { leading: 33 }) +
      text(helper, 20, 40 + titles.length * 33, portrait ? 20 : 18, muted, 550, { leading: 26 }) +
      group(body.markup, 19, contentY) };
  }

  const kicker = wrap((topic.track.id === 'os' ? 'OPERATING SYSTEMS' : 'C++') + '  /  ' + topic.module.title, inner - 42, portrait ? 16 : 17);
  const title = wrap(name, inner - 42, portrait ? 34 : 37), headerH = 43 + kicker.length * 24 + title.length * 46;
  put(rect(edge, y, inner, headerH, 'url(#banner)', 'none', 18));
  put(text(kicker, edge + 21, y + 29, portrait ? 16 : 17, '#d7eaff', 700, { leading: 24 }));
  put(text(title, edge + 21, y + 43 + kicker.length * 24, portrait ? 34 : 37, '#fff', 800, { leading: 46 }));
  y += headerH + gap;

  const introW = portrait ? inner : inner * .46, storyW = portrait ? inner : inner - introW - gap;
  const definition = panel('What does it mean?', plain, introW, palette[0]);
  const scenario = panel(g.story, g.situation, storyW, palette[3]);
  if (portrait) { put(group(definition.markup, edge, y)); y += definition.height + gap; put(group(scenario.markup, edge, y)); y += scenario.height + gap; }
  else { put(group(definition.markup, edge, y)); put(group(scenario.markup, edge + introW + gap, y)); y += Math.max(definition.height, scenario.height) + gap; }

  const goalLines = wrap(g.goal, inner - 81, portrait ? 24 : 22), goalH = 27 + goalLines.length * 32;
  put(rect(edge, y, inner, goalH, '#edf0ff', '#ccd2f3', 13));
  put(icon('flag', edge + 16, y + 13, 35, palette[1].ink));
  put(text(goalLines, edge + 65, y + 33, portrait ? 24 : 22, '#493875', 700, { leading: 32 })); y += goalH + 24;

  // Different subjects have different page compositions as well as topologies.
  const candidateSteps = portrait ? null : steps(420), candidateDiagram = portrait ? null : diagram(inner - 440);
  const wideDiagram = ['timeline', 'memory', 'pipeline', 'compare'].includes(g.diagram.kind) ||
    (!portrait && candidateSteps.height > candidateDiagram.height * 1.25);
  if (portrait) {
    const d = diagram(inner); put(group(d.markup, edge, y)); y += d.height + 25;
    const section = wrap('Step by step — what changes and why', inner, 25);
    put(text(section, edge + 2, y + 25, 25, navy, 800, { leading: 32 })); y += section.length * 32 + 16;
    const s = steps(inner); put(group(s.markup, edge, y)); y += s.height + 23;
  } else if (wideDiagram) {
    const d = diagram(inner); put(group(d.markup, edge, y)); y += d.height + 24;
    put(text('Step by step — what changes and why', edge + 2, y + 25, 26, navy, 800)); y += 45;
    const s = steps(inner, 2); put(group(s.markup, edge, y)); y += s.height + 23;
  } else {
    const leftW = 420, rightW = inner - leftW - 20;
    put(text('Step by step', edge + 2, y + 25, 26, navy, 800));
    const s = candidateSteps, d = candidateDiagram;
    put(group(s.markup, edge, y + 45)); put(group(d.markup, edge + leftW + 20, y));
    y += Math.max(s.height + 45, d.height) + 23;
  }

  const outcome = panel('The result — and why it matters', g.takeaway, inner, palette[2]);
  put(group(outcome.markup, edge, y)); y += outcome.height + 15;
  const watch = panel('One thing to watch for', g.caution, inner, palette[3], { size: portrait ? 23 : 21, leading: portrait ? 32 : 29, titleSize: portrait ? 25 : 23 });
  put(group(watch.markup, edge, y)); y += watch.height + 15;
  if (g.code) {
    const codeSize = 21, codeLines = codeRows(g.code, inner - 44, codeSize);
    const label = wrap(g.codeLabel || (topic.track.id === 'os' ? 'Model sketch for this example' : 'C++ idea for this example'), inner - 44, portrait ? 24 : 23);
    const codeTop = 26 + label.length * 31 + 16, codeH = codeTop + codeLines.length * 29 + 16;
    put(rect(edge, y, inner, codeH, '#183048', 'none', 15));
    put(text(label, edge + 22, y + 32, portrait ? 24 : 23, '#c6e2ff', 750, { leading: 31 }));
    codeLines.forEach((line, lineIndex) => put(text(line.line, edge + 22, y + codeTop + 15 + lineIndex * 29, line.size, '#f4f8e8', 500, { mono: true, leading: 29 })));
    y += codeH + 17;
  }
  const footer = wrap('A separate worked example · arrows show cause and effect · read the result after every step', inner, portrait ? 17 : 16);
  put(text(footer, edge, y + 18, portrait ? 17 : 16, muted, 500, { leading: 24 })); y += footer.length * 24 + edge;
  const description = [plain, g.story, g.situation, g.goal, ...g.steps.map((s, i) => `${i + 1}. ${s.title}. ${s.text} Result: ${s.result}`), g.takeaway, g.caution].join(' ');
  const metadata = { revision: guideRevision, key: topic.id + '/' + (index + 1), kind: g.diagram.kind, story: g.story, steps: g.steps.length };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.ceil(y)}" viewBox="0 0 ${width} ${Math.ceil(y)}" role="img" aria-labelledby="guide-title guide-desc" data-guide-revision="${guideRevision}" data-diagram-kind="${g.diagram.kind}"><title id="guide-title">${escape(name)} — ${escape(g.story)}</title><desc id="guide-desc">${escape(description)}</desc><metadata>${escape(JSON.stringify(metadata))}</metadata>${defs()}<rect width="100%" height="100%" fill="#f6f9fd"/><g font-family="DejaVu Sans,Arial,sans-serif">${svg}</g></svg>`;
}
