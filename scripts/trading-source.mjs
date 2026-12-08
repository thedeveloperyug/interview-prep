import { readFileSync } from 'node:fs';
import { sourceFile } from '../site/js/trading/catalog.mjs';

// Bundle the actual components and driver as one portable, editable C++ file.
export function tradingSource(lab) {
  if (lab.id !== 'trading-session') return readFileSync('site/' + sourceFile(lab), 'utf8');
  const includes = new Set();
  const parts = [];
  for (const [id, ns] of [
    ['tick-ring', 'feed'],
    ['event-dispatch', 'events'],
    ['risk-gate', 'risk'],
    ['order-book', 'venue'],
  ]) {
    const file = readFileSync('site/applications/' + id + '.cpp', 'utf8');
    const start = file.indexOf('\n\n');
    const end = file.indexOf('\nint main()');
    if (start < 0 || end < start) throw new Error('Cannot assemble application source: ' + id);
    for (const line of file.slice(0, start).split('\n')) includes.add(line);
    parts.push('namespace ' + ns + ' {\n' + file.slice(start, end).trim() + '\n} // namespace ' + ns);
  }
  const driver = readFileSync('examples/trading/session-main.cpp', 'utf8');
  return [...includes].sort().join('\n') + '\n\n' + parts.join('\n\n') + '\n\n' + driver;
}
