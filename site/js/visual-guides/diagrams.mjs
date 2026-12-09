import { palette, ink, muted, navy, wrap, text, rect, circle, group, pathArrow, icon, measure } from './drawing.mjs';
import { renderFlow, renderTree } from './graph-diagrams.mjs';

const p = n => palette[((n % palette.length) + palette.length) % palette.length];
const headingSize = mobile => mobile ? 23 : 21;
const detailSize = mobile => mobile ? 21 : 19;

function nodeContent(node, w, mobile = false) {
  const size = headingSize(mobile), detail = detailSize(mobile);
  const lines = wrap(node.label, w - 26, size);
  const details = node.detail ? wrap(node.detail, w - 26, detail) : [];
  const iconH = node.icon ? 49 : 0;
  const h = 28 + iconH + lines.length * (size + 7) + (details.length ? 9 + details.length * (detail + 6) : 0);
  return { lines, details, h, size, detail, iconH };
}

function node(node, x, y, w, h, n, mobile = false) {
  const t = p(n), c = nodeContent(node, w, mobile);
  let s = rect(x, y, w, h, t.pale, t.line, 15), top = y + 15;
  if (node.icon) { s += icon(node.icon, x + w / 2 - 20, top - 1, 40, t.ink); top += c.iconH; }
  s += text(c.lines, x + w / 2, top + c.size, c.size, t.ink, 750, { anchor: 'middle', leading: c.size + 7 });
  top += c.lines.length * (c.size + 7) + 10;
  if (c.details.length) s += text(c.details, x + w / 2, top + c.detail, c.detail, ink, 500, { anchor: 'middle', leading: c.detail + 6 });
  return s;
}

function banner(value, w, theme = p(0), mobile = false, label = '') {
  const size = mobile ? 23 : 21, lines = wrap(value, w - 34, size);
  const extra = label ? 29 : 0, h = 27 + extra + lines.length * (size + 7);
  return { height: h, markup: rect(0, 0, w, h, theme.pale, theme.line, 12) +
    (label ? text(label, 17, 26, 15, theme.ink, 800) : '') +
    text(lines, 17, 22 + extra, size, theme.ink, 650, { leading: size + 7 }) };
}

function legends(links, names, w, mobile = false) {
  let y = 8, markup = '';
  links.forEach((link, i) => {
    const size = mobile ? 21 : 19, label = `${names[link.from]} → ${names[link.to]}: ${link.label}`;
    const lines = wrap(label, w - 52, size);
    markup += circle(17, y + 12, 13, p(i).ink) + text(i + 1, 17, y + 18, 16, '#fff', 750, { anchor: 'middle' });
    markup += text(lines, 40, y + 19, size, ink, 550, { leading: size + 7 });
    y += Math.max(38, lines.length * (size + 7) + 13);
  });
  return { markup, height: y };
}

function pipeline(d, w, mobile) {
  let out = '', y = 0;
  if (d.input) { const b = banner(d.input, w, p(3), mobile, 'START WITH'); out += b.markup; y += b.height + 31; }
  const n = d.stages.length, cols = mobile ? 1 : n <= 4 ? n : 3;
  const gap = mobile ? 49 : 39, cw = (w - gap * (cols - 1)) / cols;
  const placed = [], rowH = [];
  d.stages.forEach((s, i) => {
    const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols;
    const valueLines = s.value ? wrap(s.value, cw - 32, detailSize(mobile)) : [];
    const baseH = nodeContent(s, cw, mobile).h;
    const h = baseH + (valueLines.length ? valueLines.length * 27 + 26 : 0);
    rowH[r] = Math.max(rowH[r] || 0, h); placed.push({ s, r, c, valueLines, baseH });
  });
  const rowY = rowH.map((_, i) => y + rowH.slice(0, i).reduce((a, h) => a + h + gap, 0));
  placed.forEach((q, i) => { q.x = q.c * (cw + gap); q.y = rowY[q.r]; q.h = rowH[q.r]; });
  for (let i = 0; i < placed.length - 1; i++) {
    const a = placed[i], b = placed[i + 1];
    if (a.r === b.r) {
      const right = b.x > a.x;
      out += pathArrow(`M${right ? a.x + cw + 3 : a.x - 3} ${a.y + a.h / 2}H${right ? b.x - 7 : b.x + cw + 7}`, p(i).ink, false, 4);
    } else out += pathArrow(`M${a.x + cw / 2} ${a.y + a.h + 3}V${b.y - 9}`, p(i).ink, false, 4);
  }
  placed.forEach((q, i) => {
    out += `<g data-trace-index="${i}">` + node(q.s, q.x, q.y, cw, q.h, i, mobile);
    out += circle(q.x + 17, q.y + 2, 16, p(i).ink) + text(i + 1, q.x + 17, q.y + 8, 17, '#fff', 800, { anchor: 'middle' });
    if (q.valueLines.length) {
      const vh = q.valueLines.length * 27 + 12, vy = q.y + q.h - vh - 10;
      out += rect(q.x + 10, vy, cw - 20, vh, '#fff', p(i).line, 8) + text(q.valueLines, q.x + cw / 2, vy + 24, detailSize(mobile), p(i).ink, 750, { anchor: 'middle', leading: 27 });
    }
    out += '</g>';
  });
  y = rowY.at(-1) + rowH.at(-1) + 24;
  if (d.output) { const b = banner(d.output, w, p(2), mobile, 'RESULT'); out += group(b.markup, 0, y); y += b.height; }
  return { markup: out, height: y };
}

function sequence(d, w, mobile) {
  const actors = d.actors, side = 10, cw = (w - side * 2) / actors.length;
  const size = mobile ? 21 : 20, heads = actors.map(a => wrap(a.name, cw - 19, size));
  const hh = 75 + Math.max(...heads.map(l => l.length)) * (size + 6);
  const centers = actors.map((_, i) => side + (i + .5) * cw);
  let y = hh + 34, out = '', events = '';
  const rows = [];
  for (const [i, e] of d.events.entries()) {
    const a = centers[e.from], b = centers[e.to], self = a === b;
    const available = self ? Math.max(cw - 15, w * .55) : Math.max(cw - 13, Math.abs(b - a) - 15);
    const lines = wrap(e.label, Math.min(w - 40, available), mobile ? 21 : 20);
    const notes = e.note ? wrap(e.note, w - 32, mobile ? 20 : 18) : [];
    const labelH = lines.length * 27, arrowY = y + labelH + 12;
    let labelX = self ? (e.from === actors.length - 1 ? a - 50 : a + 50) : (a + b) / 2;
    labelX = Math.max(available / 2 + 7, Math.min(w - available / 2 - 7, labelX));
    events += `<g data-trace-index="${i}">` + rect(labelX - Math.min(w - 24, available) / 2, y - 6, Math.min(w - 24, available), labelH + 9, '#fff', 'none', 6);
    events += text(lines, labelX, y + 17, mobile ? 21 : 20, p(e.from).ink, 700, { anchor: 'middle', leading: 27 });
    if (self) {
      const dx = e.from === actors.length - 1 ? -37 : 37;
      events += pathArrow(`M${a} ${arrowY}h${dx}v25H${a + (dx > 0 ? 3 : -3)}`, p(e.from).ink);
    } else events += pathArrow(`M${a} ${arrowY}H${b + (b > a ? -4 : 4)}`, p(e.from).ink, /notify|signal|wake|resume/i.test(e.label));
    events += circle(a, arrowY, 4, p(e.from).ink);
    const noteY = arrowY + (self ? 51 : 29);
    if (notes.length) events += rect(6, noteY - 20, w - 12, notes.length * 26 + 14, '#f4f7fb', 'none', 6) + text(notes, 16, noteY + 2, mobile ? 20 : 18, muted, 500, { leading: 26 });
    y = noteY + (notes.length ? notes.length * 26 + 20 : 13) + 18;
    if (e.state) {
      const state = e.state, sw = Math.min(w - 20, mobile ? 318 : 344);
      const sx = Math.max(10, Math.min(w - sw - 10, centers[state.actor] - sw / 2));
      const values = state.values || [], slots = Math.max(3, values.length), slotW = Math.min(64, (sw - 28 - (slots - 1) * 7) / slots);
      const label = wrap((state.label || actors[state.actor].name) + (values.length ? '' : ' · empty'), sw - 24, mobile ? 20 : 19);
      const status = state.status ? wrap(state.status, sw - 24, mobile ? 19 : 17) : [];
      const slotY = y + label.length * 25 + 14, sh = label.length * 25 + 62 + status.length * 24;
      events += rect(sx, y - 4, sw, sh, p(state.actor).pale, p(state.actor).line, 11);
      events += text(label, sx + sw / 2, y + 22, mobile ? 20 : 19, p(state.actor).ink, 750, { anchor: 'middle', leading: 25 });
      const slotsX = sx + (sw - slots * slotW - (slots - 1) * 7) / 2;
      for (let v = 0; v < slots; v++) {
        events += rect(slotsX + v * (slotW + 7), slotY, slotW, 32, values[v] ? p(state.actor).ink : '#fff', p(state.actor).line, 5);
        if (values[v]) events += text(values[v], slotsX + v * (slotW + 7) + slotW / 2, slotY + 23, mobile ? 20 : 18, '#fff', 750, { anchor: 'middle' });
      }
      if (status.length) events += text(status, sx + sw / 2, slotY + 56, mobile ? 19 : 17, muted, 550, { anchor: 'middle', leading: 24 });
      y += sh + 24;
    }
    events += '</g>';
    rows.push(y);
  }
  actors.forEach((a, i) => {
    const x = side + i * cw;
    out += `<path d="M${centers[i]} ${hh - 5}V${y - 7}" fill="none" stroke="${p(i).line}" stroke-width="2.3" stroke-dasharray="7 7"/>`;
    out += rect(x + 5, 0, cw - 10, hh, p(i).pale, p(i).line, 15);
    out += icon(a.icon || (i % 2 ? 'queue' : 'person'), centers[i] - 24, 10, 48, p(i).ink);
    out += text(heads[i], centers[i], 79, size, p(i).ink, 750, { anchor: 'middle', leading: size + 6 });
    out += pathArrow(`M${centers[i]} ${y - 18}v20`, p(i).ink);
  });
  out += events;
  return { markup: out, height: y + 14 };
}

function memory(d, w, mobile) {
  const rail = 48, bodyW = w - rail, cellGap = 8;
  let out = '', y = 0; const placed = [];
  d.containers.forEach((c, i) => {
    const size = mobile ? 22 : 21, names = wrap(c.name, bodyW - 32, size);
    const address = c.address ? wrap(c.address, bodyW - 32, mobile ? 20 : 18, true) : [];
    const headH = 25 + names.length * 29 + address.length * 25;
    const cols = Math.min(c.cells.length, mobile ? 4 : 7), cw = (bodyW - 28 - (cols - 1) * cellGap) / cols;
    const rendered = c.cells.map((value, index) => ({ lines: wrap(value, cw - 12, mobile ? 21 : 19), labels: wrap(c.labels?.[index] ?? String(index), cw + 2, mobile ? 17 : 16), index }));
    const cellH = Math.max(47, ...rendered.map(a => a.lines.length * 26 + 13));
    const rowH = cellH + Math.max(...rendered.map(a => a.labels.length)) * 22 + 16;
    const h = headH + Math.ceil(c.cells.length / cols) * rowH + 16;
    out += `<g data-trace-index="${i}">` + rect(0, y, bodyW, h, p(i).pale, p(i).line, 14);
    out += text(names, 16, y + 29, size, p(i).ink, 750, { leading: 29 });
    if (address.length) out += text(address, 16, y + 29 + names.length * 29, mobile ? 20 : 18, muted, 500, { mono: true, leading: 25 });
    rendered.forEach(a => {
      const x = 14 + (a.index % cols) * (cw + cellGap), top = y + headH + Math.floor(a.index / cols) * rowH;
      out += rect(x, top, cw, cellH, '#fff', p(i).line, 6);
      out += text(a.lines, x + cw / 2, top + 27, mobile ? 21 : 19, ink, 700, { anchor: 'middle', leading: 26 });
      out += text(a.labels, x + cw / 2, top + cellH + 21, mobile ? 17 : 16, muted, 550, { anchor: 'middle', leading: 22 });
    });
    out += '</g>';
    placed.push({ y, h }); y += h + 25;
  });
  d.links.forEach((l, i) => {
    const a = placed[l.from], b = placed[l.to], x = bodyW + 16 + (i % 2) * 15;
    const outgoing = d.links.map((e, j) => [e, j]).filter(([e]) => e.from === l.from);
    const incoming = d.links.map((e, j) => [e, j]).filter(([e]) => e.to === l.to);
    const ay = a.y + a.h * (outgoing.findIndex(([, j]) => j === i) + 1) / (outgoing.length + 1);
    const by = b.y + b.h * (incoming.findIndex(([, j]) => j === i) + 1) / (incoming.length + 1);
    out += pathArrow(`M${bodyW + 2} ${ay}H${x}V${by}H${bodyW + 3}`, p(i).ink, false, 3);
    out += circle(x, ay, 12, p(i).ink) + text(i + 1, x, ay + 5, 15, '#fff', 800, { anchor: 'middle' });
  });
  const legend = legends(d.links, d.containers.map(c => c.name), w, mobile);
  out += group(legend.markup, 0, y); y += legend.height;
  return { markup: out, height: y };
}

function timeline(d, w, mobile) {
  const labelW = mobile ? 102 : 172, right = 10, plotW = w - labelW - right;
  const rowH = mobile ? 95 : 91, top = 56, bottom = top + d.lanes.length * rowH;
  const x = v => labelW + v / d.end * plotW;
  const labels = [...new Set(d.blocks.map(b => b.label))];
  const ticks = [...new Set([0, d.end, ...d.blocks.flatMap(b => [b.start, b.end])])].sort((a, b) => a - b);
  let out = rect(labelW, top - 9, plotW, d.lanes.length * rowH + 15, '#f5f8fc', '#e1e8f0', 8);
  let lastTick = -Infinity;
  ticks.forEach((t, i) => {
    out += `<path d="M${x(t)} ${top - 9}V${bottom + 8}" stroke="#d6e2ef" stroke-width="1.3"/>`;
    const label = String(Math.round(t * 100) / 100), tw = measure(label, 18);
    if (x(t) - lastTick > tw + 8 || i === ticks.length - 1) {
      out += text(label, x(t), 31, 18, muted, 650, { anchor: 'middle' }); lastTick = x(t);
    }
  });
  d.lanes.forEach((lane, i) => {
    const lines = wrap(lane, labelW - 16, mobile ? 20 : 21);
    out += text(lines, 1, top + i * rowH + 31 - Math.max(0, lines.length - 1) * 9, mobile ? 20 : 21, navy, 750, { leading: 26 });
  });
  d.blocks.forEach((b, i) => {
    const color = labels.indexOf(b.label), bx = x(b.start) + 2, bw = x(b.end) - x(b.start) - 4, by = top + b.lane * rowH + 8;
    out += `<g data-trace-index="${i}">` + rect(bx, by, Math.max(2, bw), 56, p(color).ink, 'none', 7);
    const full = measure(b.label, 19) <= bw - 10;
    const short = full ? b.label : String(labels.indexOf(b.label) + 1);
    if (bw > 18) out += text(short, bx + bw / 2, by + 35, full ? 19 : 17, '#fff', 750, { anchor: 'middle' });
    out += '</g>';
  });
  let y = bottom + 34;
  out += text('Time → ' + (d.unit || 'time units'), w, y, mobile ? 21 : 19, muted, 650, { anchor: 'end' }); y += 28;
  labels.forEach((label, i) => {
    const entries = d.blocks.filter(b => b.label === label);
    const intervals = d.lanes.length > 1 ? d.lanes.map((lane, laneIndex) => {
      const spans = entries.filter(b => b.lane === laneIndex).map(b => `${b.start}–${b.end}`);
      return spans.length ? `${lane} ${spans.join(', ')}` : '';
    }).filter(Boolean).join('; ') : entries.map(b => `${b.start}–${b.end}`).join(', ');
    const lines = wrap(`${label}: ${intervals} ${d.unit || ''}`, w - 47, mobile ? 21 : 19);
    out += circle(15, y + 8, 13, p(i).ink) + text(i + 1, 15, y + 14, 16, '#fff', 800, { anchor: 'middle' });
    out += text(lines, 40, y + 16, mobile ? 21 : 19, ink, 550, { leading: 27 });
    y += lines.length * 27 + 11;
  });
  if (d.markers?.length) {
    for (const m of d.markers) {
      out += `<path d="M${x(m.at)} ${top - 5}V${bottom + 7}" stroke="${p(3).ink}" stroke-width="2.4" stroke-dasharray="5 5"/>`;
      const lines = wrap(`At ${m.at} ${d.unit || ''}: ${m.label}`, w - 20, mobile ? 21 : 19);
      out += text(lines, 10, y + 22, mobile ? 21 : 19, p(3).ink, 700, { leading: 27 }); y += lines.length * 27 + 13;
    }
  }
  return { markup: out, height: y + 6 };
}

function comparison(d, w, mobile) {
  const cols = mobile ? 1 : 2, gap = 25, cw = (w - (cols - 1) * gap) / cols;
  const sides = [d.left, d.right], layouts = sides.map((s, i) => {
    const titles = wrap(s.title, cw - 38, mobile ? 25 : 24);
    const items = s.items.map(v => wrap(v, cw - 73, mobile ? 23 : 21));
    const result = wrap(s.result, cw - 38, mobile ? 23 : 21);
    const headerH = 28 + titles.length * 32;
    const contentH = items.reduce((n, lines) => n + lines.length * 30 + 35, 0);
    const h = headerH + contentH + result.length * 30 + 46;
    return { titles, items, result, h, headerH };
  });
  let out = '', y = 0;
  layouts.forEach((a, i) => {
    const x = mobile ? 0 : i * (cw + gap), top = mobile ? y : 0, h = mobile ? a.h : Math.max(...layouts.map(l => l.h));
    out += `<g data-trace-index="${i}">` + rect(x, top, cw, h, p(i === 0 ? 0 : 2).pale, p(i === 0 ? 0 : 2).line, 16);
    out += text(a.titles, x + 19, top + 36, mobile ? 25 : 24, p(i === 0 ? 0 : 2).ink, 800, { leading: 32 });
    let iy = top + a.headerH + 14;
    a.items.forEach((lines, j) => {
      const itemH = lines.length * 30 + 17;
      out += circle(x + 25, iy + 16, 13, '#fff', p(i === 0 ? 0 : 2).line) + text(j + 1, x + 25, iy + 22, 16, p(i === 0 ? 0 : 2).ink, 750, { anchor: 'middle' });
      out += text(lines, x + 51, iy + 24, mobile ? 23 : 21, ink, 550, { leading: 30 });
      if (j < a.items.length - 1) out += pathArrow(`M${x + 25} ${iy + 35}V${iy + itemH + 10}`, p(i === 0 ? 0 : 2).ink);
      iy += itemH + 18;
    });
    const rh = a.result.length * 30 + 23, ry = top + h - rh - 12;
    out += rect(x + 12, ry, cw - 24, rh, '#fff', p(i === 0 ? 0 : 2).line, 10) + text(a.result, x + 19, ry + 29, mobile ? 23 : 21, p(i === 0 ? 0 : 2).ink, 750, { leading: 30 });
    out += '</g>';
    y = top + h + (mobile ? gap : 0);
  });
  return { markup: out, height: y };
}

function cycle(d, w, mobile) {
  const r = w * .32, cx = w / 2, cy = r + 80, nw = Math.min(mobile ? 144 : 184, w * .29);
  const points = d.nodes.map((n, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / d.nodes.length; return { ...n, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, angle: a }; });
  const lineSets = points.map(n => wrap(n.label, nw - 20, mobile ? 21 : 20));
  const nh = Math.max(80, ...lineSets.map(l => l.length * 26 + 26));
  let out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#dce7f2" stroke-width="15"/>`;
  points.forEach((n, i) => {
    const a1 = n.angle + .25, a2 = n.angle + Math.PI * 2 / points.length - .28;
    out += pathArrow(`M${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}A${r} ${r} 0 0 1 ${cx + Math.cos(a2) * r} ${cy + Math.sin(a2) * r}`, p(i).ink, false, 4);
  });
  const centerW = mobile ? 120 : 160, center = wrap(d.center, centerW, mobile ? 20 : 21);
  out += circle(cx, cy, centerW / 2 + 13, '#fff', '#dae5f0') + text(center, cx, cy - (center.length - 1) * 14 + 7, mobile ? 20 : 21, navy, 750, { anchor: 'middle', leading: 28 });
  points.forEach((n, i) => {
    out += `<g data-trace-index="${i}">` + rect(n.x - nw / 2, n.y - nh / 2, nw, nh, p(i).pale, p(i).line, 16);
    out += circle(n.x - nw / 2 + 13, n.y - nh / 2, 14, p(i).ink) + text(i + 1, n.x - nw / 2 + 13, n.y - nh / 2 + 5, 16, '#fff', 800, { anchor: 'middle' });
    out += text(lineSets[i], n.x, n.y - (lineSets[i].length - 1) * 13 + 7, mobile ? 21 : 20, p(i).ink, 750, { anchor: 'middle', leading: 26 });
    out += '</g>';
  });
  let y = Math.max(cy + r + 14, ...points.map(n => n.y + nh / 2)) + 24;
  points.forEach((n, i) => {
    if (!n.detail) return;
    const ls = wrap(`${i + 1}. ${n.detail}`, w - 22, mobile ? 21 : 19);
    out += text(ls, 11, y + 23, mobile ? 21 : 19, p(i).ink, 600, { leading: 27 }); y += ls.length * 27 + 12;
  });
  return { markup: out, height: y };
}

function structure(d, w, mobile) {
  const cols = mobile ? 1 : 2, gutter = 44, cw = (w - (cols - 1) * gutter - 34) / cols;
  const parts = d.groups.map((g, i) => {
    const labels = wrap(g.name, cw - 32, mobile ? 24 : 22);
    const items = g.items.map(s => wrap(s, cw - 47, mobile ? 22 : 20));
    const h = 34 + labels.length * 30 + items.reduce((sum, lines) => sum + lines.length * 28 + 22, 0);
    return { g, i, labels, items, h };
  });
  let out = '', y = 0;
  for (let r = 0; r < Math.ceil(parts.length / cols); r++) {
    const row = parts.slice(r * cols, (r + 1) * cols), h = Math.max(...row.map(a => a.h));
    row.forEach((a, c) => {
      a.x = c * (cw + gutter); a.y = y; a.h = h;
      out += `<g data-trace-index="${a.i}">` + rect(a.x, y, cw, h, p(a.i).pale, p(a.i).line, 16);
      out += text(a.labels, a.x + 16, y + 33, mobile ? 24 : 22, p(a.i).ink, 750, { leading: 30 });
      let iy = y + 35 + a.labels.length * 30;
      a.items.forEach((lines, j) => {
        const sh = lines.length * 28 + 12;
        out += rect(a.x + 13, iy, cw - 26, sh, '#fff', p(a.i).line, 7) + text(lines, a.x + 23, iy + 25, mobile ? 22 : 20, ink, 550, { leading: 28 });
        iy += sh + 10;
      });
      out += '</g>';
    }); y += h + 34;
  }
  d.links.forEach((l, i) => {
    const a = parts[l.from], b = parts[l.to];
    const outgoing = d.links.map((e, j) => [e, j]).filter(([e]) => e.from === l.from);
    const incoming = d.links.map((e, j) => [e, j]).filter(([e]) => e.to === l.to);
    const outRatio = (outgoing.findIndex(([, j]) => j === i) + 1) / (outgoing.length + 1);
    const inRatio = (incoming.findIndex(([, j]) => j === i) + 1) / (incoming.length + 1);
    let path, portX, portY;
    if (a.y === b.y) {
      const right = b.x > a.x;
      portX = right ? a.x + cw : a.x; portY = a.y + a.h * outRatio;
      path = `M${portX} ${portY}H${right ? b.x - 4 : b.x + cw + 4}`;
    } else {
      const down = b.y > a.y, rail = w - 9 - (i % 2) * 10;
      portX = a.x + cw * outRatio; portY = down ? a.y + a.h : a.y;
      const sy = portY + (down ? 15 : -15), targetY = down ? b.y - 16 : b.y + b.h + 16;
      const adjacent = down && b.y - (a.y + a.h) < 60;
      path = adjacent ? `M${portX} ${portY}V${sy}H${b.x + cw * inRatio}V${b.y - 4}` :
        `M${portX} ${portY}V${sy}H${rail}V${targetY}H${b.x + cw * inRatio}V${down ? b.y - 4 : b.y + b.h + 4}`;
    }
    out += pathArrow(path, p(i).ink);
    out += circle(portX, portY, 12, p(i).ink) + text(i + 1, portX, portY + 5, 15, '#fff', 800, { anchor: 'middle' });
  });
  const legend = legends(d.links, d.groups.map(g => g.name), w, mobile);
  out += group(legend.markup, 0, y); y += legend.height;
  if (d.caption) { const ls = wrap(d.caption, w - 16, mobile ? 21 : 19); out += text(ls, 8, y + 22, mobile ? 21 : 19, muted, 550, { leading: 27 }); y += ls.length * 27 + 17; }
  return { markup: out, height: y };
}

const renderers = { pipeline, sequence, memory, timeline, compare: comparison, flow: renderFlow, tree: renderTree, cycle, structure };
export function renderDiagram(diagram, width, mobile = false) {
  const renderer = renderers[diagram.kind];
  if (!renderer) throw new Error('Unsupported diagram kind: ' + diagram.kind);
  const result = renderer(diagram, width, mobile);
  if (!Number.isFinite(result.height) || result.height <= 0 || /(?:="[^"]*\bNaN\b[^"]*"|="undefined")/.test(result.markup)) throw new Error('Invalid diagram geometry: ' + diagram.title);
  return { ...result, markup: `<g data-diagram-kind="${diagram.kind}">${result.markup}</g>` };
}
