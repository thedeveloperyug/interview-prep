// Exact graph geometry shared by the authored flow and hierarchy diagrams.
// Node widths follow each visual row. Separate ports and outside rails prevent
// a long edge from cutting through an intervening explanatory node.
import { escape } from '../ui.mjs';
import { palette, ink, muted, navy, wrap, text, rect, circle, pathArrow, icon, measure } from './drawing.mjs';

const theme = n => palette[((n % palette.length) + palette.length) % palette.length];
const shortBranch = value => /^(yes|no|true|false|v\d+)$/i.test(value || '');
const words = value => String(value || '').split(/\s+/).filter(Boolean);
const longestWord = (value, size) => Math.max(0, ...words(value).map(word => measure(word, size)));
const round = n => Math.round(n * 100) / 100;

// When a code identifier genuinely cannot fit, prefer its punctuation boundary
// to an arbitrary cut in the middle of a word (format_ / receipts, std:: / move).
function readableWrap(value, width, size) {
  const lines = []; let line = '';
  for (let word of words(value)) {
    if (line && measure(line + ' ' + word, size) > width) { lines.push(line); line = ''; }
    while (measure(word, size) > width) {
      let fit = 1;
      while (fit < word.length && measure(word.slice(0, fit + 1), size) <= width) fit++;
      const boundaries = [];
      for (let i = 1; i <= fit; i++) {
        if (/[_<(,]/.test(word[i - 1]) || (word[i - 1] === ':' && word[i - 2] === ':') ||
            (/[a-z]/.test(word[i - 1]) && /[A-Z]/.test(word[i] || ''))) boundaries.push(i);
      }
      const cut = boundaries.at(-1) || fit;
      lines.push(word.slice(0, cut)); word = word.slice(cut);
    }
    if (word) line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function typeSize(value, available, mobile) {
  let size = mobile ? 22 : 21;
  while (size > 18 && longestWord(value, size) > available) size--;
  return size;
}

function nodePlan(item, width, mobile) {
  const decision = item.shape === 'decision';
  const available = decision ? width * .64 : width - 30;
  const size = typeSize(item.label, available, mobile);
  const lines = readableWrap(item.label, available, size);
  const leading = size + 7;
  if (decision) {
    const textH = lines.length * leading;
    return { size, lines, leading, detail: [], detailSize: 0, detailLeading: 0, iconH: 0,
      height: Math.max(144, textH * 2.65 + 24) };
  }
  let detailSize = mobile ? 20 : 19;
  while (detailSize > 18 && longestWord(item.detail, detailSize) > width - 30) detailSize--;
  const detailLeading = detailSize + 7;
  const detail = item.detail ? readableWrap(item.detail, width - 30, detailSize) : [];
  const iconH = item.icon ? 43 : 0;
  return { size, lines, leading, detail, detailSize, detailLeading, iconH,
    height: 34 + iconH + lines.length * leading + (detail.length ? 7 + detail.length * detailLeading : 0) };
}

function drawNode(item) {
  const { x, y, w, h, plan } = item;
  const t = item.shape === 'decision' ? theme(3) : item.shape === 'result' ? theme(2) : theme(item.depth ?? item.order);
  let out = '';
  if (item.shape === 'decision') {
    out += `<path d="M${x + w / 2} ${y}L${x + w} ${y + h / 2}L${x + w / 2} ${y + h}L${x} ${y + h / 2}Z" fill="${t.pale}" stroke="${t.line}" stroke-width="2"/>`;
    const first = y + h / 2 - (plan.lines.length - 1) * plan.leading / 2 + plan.size * .34;
    out += text(plan.lines, x + w / 2, first, plan.size, t.ink, 750, { anchor: 'middle', leading: plan.leading });
  } else {
    out += rect(x, y, w, h, t.pale, t.line, 14);
    let top = y + 17 + (h - plan.height) / 2;
    if (item.icon) { out += icon(item.icon, x + w / 2 - 17, top - 1, 34, t.ink); top += plan.iconH; }
    out += text(plan.lines, x + w / 2, top + plan.size, plan.size, t.ink, 750, { anchor: 'middle', leading: plan.leading });
    top += plan.lines.length * plan.leading + 7;
    if (plan.detail.length) out += text(plan.detail, x + w / 2, top + plan.detailSize, plan.detailSize, ink, 500, { anchor: 'middle', leading: plan.detailLeading });
  }
  return `<g data-trace-index="${item.order}" data-graph-node="${escape(item.id)}" data-node-box="${[x, y, w, h].map(round).join(' ')}">${out}</g>`;
}

function splitRow(items, width, mobile) {
  let columns = 2;
  if (items.length >= 3) {
    const narrow = (width - 2 * 18 - 2 * (mobile ? 24 : 30)) / 3;
    const simple = items.every(n => n.shape !== 'decision' &&
      longestWord(n.label, 18) <= narrow - 30 &&
      longestWord(n.detail, 19) <= narrow - 30 &&
      wrap(n.label, narrow - 30, 18).length <= 3 &&
      (!n.detail || wrap(n.detail, narrow - 30, 19).length <= 4));
    if (simple) columns = 3;
  }
  const rows = [];
  for (let start = 0; start < items.length; start += columns) rows.push(items.slice(start, start + columns));
  return rows;
}

function placeRows(logicalRows, edges, width, mobile) {
  const rows = logicalRows.flatMap(items => splitRow(items, width, mobile));
  const rowById = Object.fromEntries(rows.flatMap((items, row) => items.map(n => [n.id, row])));
  const railEdges = edges.filter(e => rowById[e.to] !== rowById[e.from] + 1);
  // Every exceptional edge gets its own rail; labels stay in the graph legend.
  const margin = 18 + railEdges.length * 9;
  const usable = width - margin * 2;
  if (usable < 220) throw new Error('Graph has too many outside connections for its width');
  const gap = mobile ? 24 : 30, placed = {}, rowInfo = [];
  let y = 48;
  for (const [row, items] of rows.entries()) {
    const cw = items.length === 1 ? Math.min(usable, mobile ? 360 : 430) : (usable - gap * (items.length - 1)) / items.length;
    const start = (width - (cw * items.length + gap * (items.length - 1))) / 2;
    const plans = items.map(n => nodePlan(n, cw, mobile)), h = Math.max(...plans.map(p => p.height));
    const outgoing = edges.filter(e => rowById[e.from] === row);
    const incomingNext = edges.filter(e => rowById[e.to] === row + 1);
    const after = 85 + Math.max(outgoing.length * 15, incomingNext.length * 10);
    items.forEach((item, i) => {
      placed[item.id] = { ...item, x: start + i * (cw + gap), y, w: cw, h, plan: plans[i], visualRow: row };
    });
    rowInfo.push({ y, h, after }); y += h + after;
  }
  return { placed, rows: rowInfo, margin, height: y, railEdges };
}

function boundaryPort(item, fraction, bottom) {
  const x = item.x + item.w * fraction;
  if (item.shape !== 'decision') return { x, y: bottom ? item.y + item.h : item.y };
  const halfHeight = item.h / 2 * (1 - Math.abs(fraction - .5) * 2);
  return { x, y: item.y + item.h / 2 + (bottom ? halfHeight : -halfHeight) };
}

function portMaps(edges, placed) {
  const starts = new Map(), ends = new Map();
  for (const item of Object.values(placed)) {
    const outgoing = edges.map((e, i) => ({ e, i })).filter(q => q.e.from === item.id)
      .sort((a, b) => placed[a.e.to].x - placed[b.e.to].x || a.i - b.i);
    const incoming = edges.map((e, i) => ({ e, i })).filter(q => q.e.to === item.id)
      .sort((a, b) => placed[a.e.from].x - placed[b.e.from].x || a.i - b.i);
    outgoing.forEach((q, i) => starts.set(q.i, boundaryPort(item, (i + 1) / (outgoing.length + 1), true)));
    incoming.forEach((q, i) => ends.set(q.i, boundaryPort(item, (i + 1) / (incoming.length + 1), false)));
  }
  return { starts, ends };
}

function drawEdges(d, layout, width, mobile) {
  const { placed, rows } = layout, { starts, ends } = portMaps(d.edges, placed);
  const sourceRanks = new Map(), targetRanks = new Map(), rowCounts = new Map(), targetCounts = new Map();
  d.edges.forEach((e, i) => {
    const sourceRow = placed[e.from].visualRow, targetRow = placed[e.to].visualRow;
    sourceRanks.set(i, rowCounts.get(sourceRow) || 0); rowCounts.set(sourceRow, (rowCounts.get(sourceRow) || 0) + 1);
    targetRanks.set(i, targetCounts.get(targetRow) || 0); targetCounts.set(targetRow, (targetCounts.get(targetRow) || 0) + 1);
  });
  let out = '', labels = '', railIndex = 0;
  const legend = [];
  for (const [i, edge] of d.edges.entries()) {
    const a = placed[edge.from], b = placed[edge.to], start = starts.get(i), end = ends.get(i);
    const sourceBottom = rows[a.visualRow].y + rows[a.visualRow].h;
    const fromY = sourceBottom + 47 + sourceRanks.get(i) * 15;
    const toY = rows[b.visualRow].y - 21 - targetRanks.get(i) * 7;
    const adjacent = b.visualRow === a.visualRow + 1;
    const color = theme(i).ink;
    let points;
    if (adjacent) {
      points = [[start.x, start.y + 2], [start.x, fromY], [end.x, fromY], [end.x, end.y - 6]];
    } else {
      const goLeft = (b.x + b.w / 2 === width / 2 ? a.x + a.w / 2 < width / 2 : b.x + b.w / 2 < width / 2);
      const rail = goLeft ? 7 + railIndex * 9 : width - 7 - railIndex * 9; railIndex++;
      points = [[start.x, start.y + 2], [start.x, fromY], [rail, fromY], [rail, toY], [end.x, toY], [end.x, end.y - 6]];
    }
    const path = points.map((v, j) => `${j ? 'L' : 'M'}${round(v[0])} ${round(v[1])}`).join(' ');
    out += `<g data-graph-edge="${i + 1}" data-edge-from="${escape(edge.from)}" data-edge-to="${escape(edge.to)}" data-edge-points="${points.map(v => v.map(round).join(',')).join(' ')}">${pathArrow(path, color, b.visualRow <= a.visualRow, 2.7)}</g>`;
    if (!edge.label) continue;
    const labelY = sourceBottom + 25;
    if (shortBranch(edge.label)) {
      labels += text(edge.label, start.x + 7, labelY, mobile ? 19 : 18, color, 750);
    } else {
      const cx = start.x + 15;
      labels += circle(cx, labelY - 6, 10.5, color) + text(i + 1, cx, labelY - 1, 14, '#fff', 800, { anchor: 'middle' });
      legend.push({ number: i + 1, color, from: a.label, to: b.label, label: edge.label });
    }
  }
  return { markup: out + labels, legend };
}

function drawLegend(d, entries, width, y, mobile) {
  let out = '', top = y;
  if (entries.length) {
    out += text('Arrow details', 3, top + 24, mobile ? 22 : 21, navy, 750); top += 43;
    for (const item of entries) {
      const size = mobile ? 20 : 18;
      const label = `${item.from} → ${item.to}: ${item.label}`;
      const lines = wrap(label, width - 43, size), leading = size + 7;
      out += circle(13, top + 12, 10.5, item.color) + text(item.number, 13, top + 17, 14, '#fff', 800, { anchor: 'middle' });
      out += text(lines, 32, top + 20, size, ink, 500, { leading });
      top += lines.length * leading + 16;
    }
  }
  const decisions = d.nodes.filter(n => n.shape === 'decision' && n.detail);
  if (decisions.length) {
    if (entries.length) top += 6;
    out += text('What the decisions check', 3, top + 24, mobile ? 22 : 21, navy, 750); top += 43;
    for (const item of decisions) {
      const lines = wrap(`${item.label}: ${item.detail}`, width - 14, mobile ? 20 : 18);
      out += text(lines, 7, top + 21, mobile ? 20 : 18, theme(3).ink, 550, { leading: mobile ? 27 : 25 });
      top += lines.length * (mobile ? 27 : 25) + 15;
    }
  }
  return { markup: out, height: top - y };
}

function renderGraph(d, logicalRows, width, mobile) {
  const layout = placeRows(logicalRows, d.edges, width, mobile), arrows = drawEdges(d, layout, width, mobile);
  let out = arrows.markup;
  for (const node of d.nodes) out += drawNode(layout.placed[node.id]);
  const legend = drawLegend(d, arrows.legend, width, layout.height - 27, mobile);
  out += legend.markup;
  return { markup: out, height: Math.ceil(layout.height - 27 + legend.height + 5) };
}

export function renderFlow(d, width, mobile = false) {
  const rows = new Map();
  d.nodes.forEach((n, i) => { const row = n.row || 0; if (!rows.has(row)) rows.set(row, []); rows.get(row).push({ ...n, order: i }); });
  const logicalRows = [...rows].sort(([a], [b]) => a - b).map(([, nodes]) => nodes.sort((a, b) => (a.col || 0) - (b.col || 0) || a.order - b.order));
  return renderGraph(d, logicalRows, width, mobile);
}

export function renderTree(d, width, mobile = false) {
  const nodes = new Map(d.nodes.map((n, i) => [n.id, { ...n, order: i }]));
  const indegree = new Map(d.nodes.map(n => [n.id, 0]));
  const children = new Map(d.nodes.map(n => [n.id, []]));
  for (const edge of d.edges) {
    if (!nodes.has(edge.from) || !nodes.has(edge.to)) throw new Error('Unknown hierarchy endpoint');
    indegree.set(edge.to, indegree.get(edge.to) + 1); children.get(edge.from).push(edge.to);
  }
  const queue = d.nodes.filter(n => indegree.get(n.id) === 0).map(n => n.id), depths = new Map(queue.map(id => [id, 0]));
  let visited = 0;
  while (queue.length) {
    const id = queue.shift(); visited++;
    for (const to of children.get(id)) {
      depths.set(to, Math.max(depths.get(to) || 0, depths.get(id) + 1));
      indegree.set(to, indegree.get(to) - 1);
      if (indegree.get(to) === 0) queue.push(to);
    }
  }
  if (visited !== nodes.size) throw new Error('Hierarchy contains a cycle');
  const rows = new Map();
  for (const item of nodes.values()) {
    const depth = depths.get(item.id); if (!rows.has(depth)) rows.set(depth, []);
    rows.get(depth).push({ ...item, depth });
  }
  const logicalRows = [...rows].sort(([a], [b]) => a - b).map(([, row]) => row);
  return renderGraph(d, logicalRows, width, mobile);
}
