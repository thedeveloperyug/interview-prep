import foundationsLanguage from './foundations-language.mjs';
import librarySystems from './library-systems.mjs';
import operatingSystems from './operating-systems.mjs';

export const guideRevision = 'concept-scenes-v2';
export const visualGuides = { ...foundationsLanguage, ...librarySystems, ...operatingSystems };
const kinds = new Set(['pipeline', 'sequence', 'memory', 'timeline', 'tree', 'compare', 'cycle', 'structure', 'flow']);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
function assert(ok, message) { if (!ok) throw new Error(message); }

function validateDiagram(d, key) {
  const fail = reason => 'Invalid visual guide ' + key + ': ' + reason;
  assert(d && kinds.has(d.kind) && nonempty(d.title), fail('diagram kind and title are required'));
  const list = (value, min, name) => assert(Array.isArray(value) && value.length >= min, fail(name));
  const links = (values, count) => {
    list(values, 1, 'connections');
    for (const e of values) assert(Number.isInteger(e.from) && Number.isInteger(e.to) && e.from >= 0 && e.to >= 0 && e.from < count && e.to < count && nonempty(e.label), fail('connection endpoints / label'));
  };
  if (d.kind === 'pipeline') { list(d.stages, 3, 'pipeline stages'); for (const n of d.stages) assert(nonempty(n.label) && nonempty(n.detail), fail('stage text')); }
  if (d.kind === 'sequence') {
    list(d.actors, 2, 'sequence actors'); list(d.events, 3, 'sequence events'); links(d.events, d.actors.length);
    for (const a of d.actors) assert(nonempty(a.name), fail('actor name'));
    for (const e of d.events) if (e.state) assert(Number.isInteger(e.state.actor) && e.state.actor >= 0 && e.state.actor < d.actors.length && Array.isArray(e.state.values) && e.state.values.every(nonempty), fail('sequence state snapshot'));
  }
  if (d.kind === 'memory') { list(d.containers, 2, 'memory containers'); links(d.links, d.containers.length); for (const c of d.containers) { assert(nonempty(c.name), fail('memory label')); list(c.cells, 1, 'memory cells'); assert(c.cells.every(nonempty), fail('memory values')); if (c.labels) assert(c.labels.length === c.cells.length, fail('memory addresses')); } }
  if (d.kind === 'timeline') {
    list(d.lanes, 1, 'timeline lanes'); list(d.blocks, 1, 'timeline blocks'); assert(d.end > 0 && Number.isFinite(d.end), fail('timeline duration'));
    for (const b of d.blocks) assert(Number.isInteger(b.lane) && b.lane >= 0 && b.lane < d.lanes.length && b.start >= 0 && b.end > b.start && b.end <= d.end && nonempty(b.label), fail('timeline interval'));
    for (const m of d.markers || []) assert(m.at >= 0 && m.at <= d.end && nonempty(m.label), fail('timeline marker'));
  }
  if (d.kind === 'tree' || d.kind === 'flow') {
    list(d.nodes, 3, 'graph nodes'); list(d.edges, 2, 'graph connections'); const ids = new Set(d.nodes.map(n => n.id)); assert(ids.size === d.nodes.length, fail('duplicate graph node'));
    for (const n of d.nodes) { assert(nonempty(n.id) && nonempty(n.label), fail('node label')); if (d.kind === 'flow') assert(Number.isInteger(n.row) && n.row >= 0 && Number.isInteger(n.col) && n.col >= 0 && n.col <= 2, fail('node position')); }
    for (const e of d.edges) assert(ids.has(e.from) && ids.has(e.to) && e.from !== e.to, fail('graph endpoint'));
    if (d.kind === 'tree') {
      assert(ids.has(d.root), fail('tree root')); const visiting = new Set(), visited = new Set();
      const visit = id => { assert(!visiting.has(id), fail('tree contains a cycle')); if (visited.has(id)) return; visiting.add(id); for (const edge of d.edges.filter(e => e.from === id)) visit(edge.to); visiting.delete(id); visited.add(id); }; visit(d.root);
      assert(visited.size === ids.size, fail('disconnected tree'));
    }
  }
  if (d.kind === 'compare') for (const side of [d.left, d.right]) { assert(side && nonempty(side.title) && nonempty(side.result), fail('comparison result')); list(side.items, 2, 'comparison items'); }
  if (d.kind === 'cycle') { list(d.nodes, 3, 'cycle states'); assert(nonempty(d.center), fail('cycle invariant')); for (const n of d.nodes) assert(nonempty(n.label), fail('cycle state label')); }
  if (d.kind === 'structure') { list(d.groups, 2, 'structure groups'); links(d.links, d.groups.length); for (const g of d.groups) { assert(nonempty(g.name), fail('group label')); list(g.items, 1, 'group items'); } }
}

export function visualGuide(topic, index) {
  const key = topic.id + '/' + (index + 1), g = visualGuides[key];
  assert(g, 'Missing independently authored visual guide: ' + key);
  for (const field of ['story', 'situation', 'goal', 'takeaway', 'caution']) assert(nonempty(g[field]), 'Missing ' + field + ': ' + key);
  assert(g.steps?.length >= 3, 'Missing explanation steps: ' + key);
  for (const step of g.steps) for (const field of ['title', 'text', 'result']) assert(nonempty(step[field]), 'Missing step ' + field + ': ' + key);
  validateDiagram(g.diagram, key); return g;
}

export function validateVisualGuides(topics) {
  const expected = topics.filter(t => ['cpp', 'os'].includes(t.track.id)).flatMap(t => t.concepts.map((_, i) => { visualGuide(t, i); return t.id + '/' + (i + 1); }));
  const expectedSet = new Set(expected), stories = new Set();
  for (const key of Object.keys(visualGuides)) {
    assert(expectedSet.has(key), 'Orphaned visual guide: ' + key);
    assert(!stories.has(visualGuides[key].story), 'Repeated infographic story: ' + key); stories.add(visualGuides[key].story);
  }
  assert(expected.length === Object.keys(visualGuides).length, 'Visual guide coverage mismatch'); return expected.length;
}
