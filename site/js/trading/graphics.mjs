import { escape } from '../ui.mjs';

const tile = (label, value) =>
  `<div class="trade-tile"><small>${escape(label)}</small><strong>${escape(value)}</strong></div>`;
const latest = (lines, re) =>
  lines
    .map((line) => line.match(re))
    .filter(Boolean)
    .at(-1);

function bookGraphic(lines) {
  const sides = { Bids: [], Asks: [] };
  let recognized = false;
  for (const line of lines) {
    const heading = line.match(/^(Bids|Asks)(?: |$)/);
    if (heading) {
      recognized = true;
      sides[heading[1]] = [...line.matchAll(/\[(\d+) x (\d+) #(\d+)\]/g)].map(([, price, size, id]) => ({
        price,
        size: Number(size),
        id,
      }));
    }
    const fill = line.match(/^Fill (\d+) at \d+ against #(\d+)$/);
    if (fill)
      for (const side of Object.values(sides)) {
        const order = side.find((o) => o.id === fill[2]);
        if (order) order.size = Math.max(0, order.size - Number(fill[1]));
      }
  }
  if (!recognized) return '';
  return `<div class="book-view">${Object.entries(sides)
    .map(([name, orders]) => {
      const live = orders.filter((o) => o.size > 0);
      return `<div class="book-side"><h4>${name === 'Bids' ? 'Buyers · bids' : 'Sellers · asks'}</h4>${
        live
          .map(
            (o) =>
              `<div class="book-ticket"><span>#${o.id}</span><strong>${o.price}</strong><small>× ${o.size} ${o.size === 1 ? 'share' : 'shares'}</small></div>`,
          )
          .join('') || '<small>No displayed orders</small>'
      }</div>`;
    })
    .join('')}</div>`;
}

function ringGraphic(lines) {
  const slots = Number(latest(lines, /^Ring slots (\d+)$/)?.[1] || 4);
  if (
    !Number.isSafeInteger(slots) ||
    slots < 2 ||
    !lines.some((l) => /^(Ring slots|Queued tick|Dropped tick|Tick )/.test(l))
  )
    return '';
  const tray = new Map();
  let write = 0,
    read = 0,
    dropped;
  for (const line of lines) {
    const queued = line.match(/^Queued tick (\d+)$/);
    if (queued) {
      tray.set(write, queued[1]);
      write = (write + 1) % slots;
    }
    if (/^Tick \d+ price /.test(line)) {
      tray.delete(read);
      read = (read + 1) % slots;
    }
    const full = line.match(/^Dropped tick (\d+)$/);
    if (full) dropped = full[1];
  }
  return `<div class="tray-view">${Array.from(
    { length: Math.min(slots, 16) },
    (_, i) =>
      `<div class="tray ${tray.has(i) ? 'occupied' : ''}"><small>Slot ${i}</small><strong>${tray.has(i) ? '#' + tray.get(i) : 'Empty'}</strong><em>${[i === read ? 'read' : '', i === write ? 'write' : ''].filter(Boolean).join(' / ')}</em></div>`,
  ).join('')}</div>
    <p class="trade-key">${slots > 16 ? 'First 16 slots shown. ' : ''}${slots - 1} usable · ${tray.size} queued${dropped ? ' · dropped #' + dropped : ''}</p>`;
}

function dispatchGraphic(lines) {
  const quote = latest(lines, /^Quote (\d+)\/(\d+) midpoint ([\d.e+-]+) wide alerts (\d+)$/i);
  if (!quote) return '';
  return `<div class="signal-view">${tile('Incoming bid / ask', quote[1] + ' / ' + quote[2])}<div class="signal-wires" aria-hidden="true"></div>
    <div class="signal-targets">${tile('Midpoint', quote[3])}${tile('Wide alerts', quote[4])}</div></div>`;
}
function riskGraphic(lines) {
  const order = latest(lines, /^Order (\d+) -> ([a-z ]+)$/);
  const exposure = latest(lines, /^Position (-?\d+) open buys (\d+) open sells (\d+)$/);
  if (!order && !exposure) return '';
  return `<div class="risk-view">${order ? `<div class="gate-verdict ${order[2] === 'accepted' ? 'allow' : 'deny'}">Order #${order[1]} · ${escape(order[2])}</div>` : ''}
    ${exposure ? `<div class="risk-values">${tile('Possible low', Number(exposure[1]) - Number(exposure[3]))}${tile('Filled position', exposure[1])}${tile('Possible high', Number(exposure[1]) + Number(exposure[2]))}</div><p class="trade-key">Open buys ${exposure[2]} · Open sells ${exposure[3]}</p>` : ''}</div>`;
}
function budgetGraphic(lines) {
  const costs = ['Local p50', 'Local p99', 'External round trip', 'Including external trip at p99']
    .map((label) => {
      const match = latest(lines, new RegExp('^' + label + ' (\\d+) ns$'));
      return match && [label, Number(match[1])];
    })
    .filter(Boolean);
  if (!costs.length) return '';
  const longest = Math.max(1, ...costs.map((c) => c[1]));
  return `<div class="budget-view">${costs
    .map(
      ([label, n]) =>
        `<div><div class="budget-label"><span>${label}</span><b>${n.toLocaleString('en-US')} ns</b></div><div class="budget-track"><i style="width:${(100 * n) / longest}%"></i></div></div>`,
    )
    .join('')}</div>`;
}
function sessionGraphic(lines) {
  const start = lines.findLastIndex((line) => /^Received [0-9]+ ask [0-9]+$/.test(line));
  if (start < 0) return '';
  const turn = lines.slice(start);
  const [, seq, price] = turn[0].match(/^Received ([0-9]+) ask ([0-9]+)$/);
  const decision = latest(turn, /^Risk ([a-z ]+)$/);
  const fill = latest(turn, /^Executed (\d+) of (\d+)$/);
  const stale = turn.includes('Hold for snapshot');
  return `<div class="risk-values">${tile('Feed sequence', '#' + seq + ' at ' + price)}${tile('Risk', stale ? 'Feed stale' : decision?.[1] || 'Pending')}${tile('Execution', fill ? fill[1] + ' of ' + fill[2] : stale || (decision && decision[1] !== 'accepted') ? 'Held' : 'Pending')}</div>`;
}
const renderers = {
  'trading-session': sessionGraphic,
  'order-book': bookGraphic,
  'tick-ring': ringGraphic,
  'event-dispatch': dispatchGraphic,
  'risk-gate': riskGraphic,
  'latency-budget': budgetGraphic,
};
export function tradingGraphic(id, lines) {
  const html = renderers[id]?.(lines);
  return html ? `<div class="trading-graphic" data-graphic="${id}">${html}</div>` : '';
}
