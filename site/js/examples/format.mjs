import { example } from '../curriculum-format.mjs';

// Keep each editable file self-contained. Shared setup only supplies headers and main.
export function demo(headers, note, body, definitions = '', options = {}) {
  const statements = body
    .trim()
    .split('\n')
    .map((line) => (line ? '    ' + line : ''))
    .join('\n');
  return {
    code: example(
      ['iostream', ...headers.split(' ').filter(Boolean)],
      (definitions ? definitions.trim() + '\n\n' : '') + 'int main() {\n' + statements + '\n}',
    ),
    note,
    ...options,
  };
}

// An existing lesson program is a valid example for this particular concept.
export const original = null;
