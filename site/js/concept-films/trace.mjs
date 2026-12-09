import { escape } from '../ui.mjs';
import { renderDiagram } from '../visual-guides/diagrams.mjs';
import { defs } from '../visual-guides/drawing.mjs';

const join = (values) =>
  values.filter((value) => value !== undefined && value !== null && value !== '').join(' · ');
const tracePart = (name, detail) => ({ name, detail });
let nextInstance = 0;

// These arrays are in the same source order as the SVG's data-trace-index groups.
function partsFor(diagram) {
  const d = diagram;
  switch (d.kind) {
    case 'pipeline':
      return d.stages.map((s) => tracePart(s.label, join([s.detail, s.value])));
    case 'sequence':
      return d.events.map((e) => {
        const route = d.actors[e.from].name + ' → ' + d.actors[e.to].name;
        const snapshot = e.state && join([e.state.label, e.state.values?.join(', '), e.state.status]);
        return tracePart(e.label, join([route, e.note, snapshot]));
      });
    case 'memory':
      return d.containers.map((c) =>
        tracePart(
          c.name,
          join([
            c.address,
            c.cells.map((value, i) => (c.labels?.[i] ? c.labels[i] + ' → ' + value : value)).join(' · '),
          ]),
        ),
      );
    case 'timeline':
      return d.blocks.map((b) =>
        tracePart(
          b.label,
          join([d.lanes[b.lane], [b.start, b.end].join('–') + ' ' + (d.unit || 'time units')]),
        ),
      );
    case 'compare':
      return [d.left, d.right].map((s) => tracePart(s.title, join([...s.items, s.result])));
    case 'structure':
      return d.groups.map((g, i) =>
        tracePart(
          g.name,
          join([
            ...g.items,
            ...d.links.filter((l) => l.from === i).map((l) => l.label + ' → ' + d.groups[l.to].name),
          ]),
        ),
      );
    case 'cycle':
      return d.nodes.map((n, i) =>
        tracePart(n.label, join([n.detail, 'Next → ' + d.nodes[(i + 1) % d.nodes.length].label])),
      );
    case 'flow':
    case 'tree': {
      const labels = new Map(d.nodes.map((n) => [n.id, n.label]));
      return d.nodes.map((n) => {
        const links = d.edges
          .filter((e) => e.from === n.id)
          .map((e) => (e.label ? e.label + ' → ' : 'To ') + labels.get(e.to));
        if (!links.length && !n.detail) {
          for (const e of d.edges.filter((edge) => edge.to === n.id))
            links.push(labels.get(e.from) + ' → ' + n.label + (e.label ? ' (' + e.label + ')' : ''));
        }
        return tracePart(n.label, join([n.detail, ...links]));
      });
    }
    default:
      throw new Error('Unknown technical diagram: ' + d.kind);
  }
}

export function traceMarkup() {
  return `<details class="trace-details"><summary>Trace the technical diagram</summary>
    <div class="trace-body"><h3 class="trace-title"></h3>
    <div class="trace-viewport" tabindex="0" role="region" aria-label="Technical diagram. Use left and right arrow keys to change the highlighted part."></div>
    <div class="trace-controls"><button class="button trace-prev" type="button">Previous part</button>
    <span class="trace-count"></span><button class="button trace-next" type="button">Next part</button></div>
    <div class="trace-reading" aria-live="polite" aria-atomic="true"><strong class="trace-name"></strong><p class="trace-caption"></p></div>
    </div></details>`;
}

export function mountTrace(element) {
  const viewport = element.querySelector('.trace-viewport');
  const previous = element.querySelector('.trace-prev'),
    next = element.querySelector('.trace-next');
  const title = element.querySelector('.trace-title'),
    count = element.querySelector('.trace-count');
  const name = element.querySelector('.trace-name'),
    caption = element.querySelector('.trace-caption');
  const screen = window.matchMedia('(max-width: 640px)');
  const instance = 'technical-trace-' + ++nextInstance + '-';
  let guide,
    parts,
    groups,
    outline,
    current = 0;

  function select(index) {
    if (!groups || index < 0 || index >= groups.length) return;
    groups[current].classList.remove('trace-active');
    current = index;
    const active = groups[index];
    active.classList.add('trace-active');
    const box = active.getBBox();
    for (const [attr, value] of Object.entries({
      x: box.x - 3,
      y: box.y - 3,
      width: box.width + 6,
      height: box.height + 6,
    })) {
      outline.setAttribute(attr, value);
    }
    previous.disabled = index === 0;
    next.disabled = index === parts.length - 1;
    count.textContent = `Part ${index + 1} of ${parts.length}`;
    name.textContent = parts[index].name;
    caption.textContent = parts[index].detail;
    const area = viewport.getBoundingClientRect(),
      target = active.getBoundingClientRect();
    if (target.top < area.top || target.bottom > area.bottom)
      viewport.scrollTop += target.top - area.top - Math.max(0, (area.height - target.height) / 2);
  }

  function draw() {
    if (!element.open || !guide) return;
    const diagram = guide.diagram,
      mobile = screen.matches;
    const width = mobile ? 488 : 950;
    const { markup, height } = renderDiagram(diagram, width, mobile);
    // Each inline diagram needs local marker IDs, even when several players share the page.
    const scoped = (defs() + markup).replace(
      /(id="|url\(#)(arrow-(?:\d+|dark)|banner)(?=["\)])/g,
      '$1' + instance + '$2',
    );
    viewport.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-9 -9 ${width + 18} ${height + 18}"
      role="img" aria-label="${escape(diagram.title)}" font-family="DejaVu Sans,Arial,sans-serif">
      ${scoped}<rect class="trace-outline" rx="6" aria-hidden="true"/></svg>`;
    parts = partsFor(diagram);
    groups = [...viewport.querySelectorAll('[data-trace-index]')];
    outline = viewport.querySelector('.trace-outline');
    title.textContent = diagram.title;
    select(current);
  }

  function onToggle() {
    if (element.open && !groups) draw();
  }
  function onViewportClick(event) {
    const group = event.target.closest('[data-trace-index]');
    if (group) select(Number(group.dataset.traceIndex));
  }
  function onKey(event) {
    if (
      !element.open ||
      !groups ||
      event.target.closest('summary') ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const positions = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: parts.length - 1 };
    if (Object.hasOwn(positions, event.key)) {
      event.preventDefault();
      select(positions[event.key]);
    }
  }
  function onLayoutChange() {
    groups = undefined;
    draw();
  }
  previous.onclick = () => select(current - 1);
  next.onclick = () => select(current + 1);
  element.addEventListener('toggle', onToggle);
  element.addEventListener('keydown', onKey);
  viewport.addEventListener('click', onViewportClick);
  screen.addEventListener('change', onLayoutChange);
  return {
    choose(nextGuide) {
      if (guide === nextGuide) return;
      guide = nextGuide;
      current = 0;
      groups = undefined;
      viewport.replaceChildren();
      draw();
    },
    destroy() {
      previous.onclick = null;
      next.onclick = null;
      element.removeEventListener('toggle', onToggle);
      element.removeEventListener('keydown', onKey);
      viewport.removeEventListener('click', onViewportClick);
      screen.removeEventListener('change', onLayoutChange);
    },
  };
}
