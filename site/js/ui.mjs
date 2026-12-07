const paths = {
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16"/>',
  terminal: '<path d="m5 7 5 5-5 5m8 0h6"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  flask: '<path d="M9 3h6m-5 0v7l-6 9a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2l-6-9V3M7 15h10"/>',
  chart: '<path d="M4 19V5m0 14h16M8 15v-3m4 3V9m4 6V6"/>',
  network: '<circle cx="4" cy="7" r="2"/><circle cx="4" cy="17" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="20" cy="18" r="2"/><path d="m6 8 4 3m-4 5 4-3m4-2 4-4m-4 6 4 4"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v2m6-2v2m-6 14v2m6-2v2M3 9h2m-2 6h2m14-6h2m-2 6h2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1 0-4h13M4 5v14m4-12h7m-7 4h5"/>',
  layers: '<path d="m12 2 10 6-10 6L2 8zm0 16 10-6m-10 6L2 12m10 10 10-6m-10 6L2 16"/>',
  boxes: '<path d="m12 2 5 3v6l-5 3-5-3V5zM7 11l-5 3v6l5 3 5-3v-6m5-3 5 3v6l-5 3-5-3m0-12 5-3m-5 3L7 5m5 3v6"/>',
  braces: '<path d="M9 4H7a2 2 0 0 0-2 2v3a3 3 0 0 1-3 3 3 3 0 0 1 3 3v3a2 2 0 0 0 2 2h2m6-16h2a2 2 0 0 1 2 2v3a3 3 0 0 0 3 3 3 3 0 0 0-3 3v3a2 2 0 0 1-2 2h-2"/>',
  spark: '<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 7v10m12-10c0 7-12 3-12 10"/>',
  wrench: '<path d="M21 7a5 5 0 0 1-6.5 4.8L6 20.3a2 2 0 0 1-2.8-2.8l8.5-8.5A5 5 0 0 1 18 3l-3 3 3 3 3-3z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  onward: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  external: '<path d="M13 5h6v6m0-6-9 9m8-1v6H5V6h6"/>',
  github: '<path d="M9 19c-4.3 1.2-4.3-2-6-2.4M15 22v-3.3c0-.9.3-1.5.5-1.8 3.2-.4 5.5-1.5 5.5-5.3 0-1.2-.4-2.4-1.3-3.3.2-.9.1-2.1-.3-3.3 0 0-1 .1-3.3 1.5a12 12 0 0 0-6.2 0C7.6 5.1 6.6 5 6.6 5c-.4 1.2-.5 2.4-.3 3.3A4.6 4.6 0 0 0 5 11.6c0 3.8 2.3 4.9 5.5 5.3-.3.4-.5 1-.5 1.8V22"/>',
  play: '<path d="m8 5 12 7-12 7z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.3 2.7c-.8.4-1.3 1.2-1.3 2.3m0 3h.01"/>',
};

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.book}</svg>`;
}

export const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const cppTokens = /(\/\/[^\n]*|^\s*#[a-z]+[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\b(?:int|float|double|bool|void|char|long|const|constinit|constexpr|consteval|return|auto|if|else|for|while|break|continue|using|namespace|struct|class|public|private|template|typename|try|catch|throw|explicit|virtual|override|static|new|delete|noexcept|concept|requires|co_await|co_return|false|true)\b|\b(?:0[bBxX][\da-fA-F]+|\d+(?:\.\d+)?)\b|\bstd\b)/gm;

export function highlight(source) {
  let cursor = 0;
  let formatted = '';
  for (const match of source.matchAll(cppTokens)) {
    const token = match[0];
    const kind = token.startsWith('//') ? 'comment' : token.trimStart().startsWith('#') ? 'include'
      : /^["']/.test(token) ? 'string' : /^\d/.test(token) ? 'number' : token === 'std' ? 'std' : 'keyword';
    formatted += escape(source.slice(cursor, match.index)) + `<span class="token-${kind}">${escape(token)}</span>`;
    cursor = match.index + token.length;
  }
  return formatted + escape(source.slice(cursor));
}

export const visuals = {
  array: {
    title: 'Array memory', summary: 'Follow indexes to contiguous addresses.', topic: 'arrays', icon: 'grid', color: 'blue',
    steps: ['Index 0 starts at the base address, 0x1000.', 'Index 1 is one element, or 4 bytes, past the base.', 'Index 2 is at base + 2 × 4 bytes.', 'Index 3 is the final valid element in this array.'],
  },
  memory: {
    title: 'Stack & heap', summary: 'Trace object lifetime and ownership.', topic: 'memory-layout', icon: 'layers', color: 'mint',
    steps: ['The function enters scope and begins creating the owner.', 'The owner now manages a dynamically allocated int.', 'Dereferencing the owner reads the allocated value.', 'The owner is destroyed at scope exit and releases the allocation.'],
  },
  threads: {
    title: 'Thread scheduling', summary: 'See how execution forks and rejoins.', topic: 'threads', icon: 'branch', color: 'violet',
    steps: ['The caller starts a worker thread.', 'The worker progresses independently of the caller.', 'The worker finishes its task.', 'join() completes after the worker finishes.'],
  },
  vector: {
    title: 'Vector reallocation', summary: 'See what happens when capacity runs out.', topic: 'sequences', icon: 'boxes', color: 'blue',
    steps: ['The existing buffer has three elements and no spare capacity.', 'The vector obtains storage for a larger buffer.', 'The existing elements are transferred to the new buffer.', 'The new element is stored and the old storage is released.'],
  },
  mutex: {
    title: 'Mutex and shared state', summary: 'Watch two threads take turns updating a counter.', topic: 'data-races', icon: 'terminal', color: 'mint',
    steps: ['Thread A acquires the mutex. Thread B waits.', 'Thread A updates the protected counter while holding the mutex.', 'Thread A releases and Thread B acquires the mutex.', 'Thread B updates the counter while holding the mutex.'],
  },
};
