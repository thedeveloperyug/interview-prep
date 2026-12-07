// Compiler Explorer executes edited source on explicit Run. The unchanged lesson
// can use the precompiled WebAssembly program bundled with GitHub Pages.
export async function compileEdited(source, signal) {
  const files = [];
  if (/^\s*#\s*include\s*["<]visualize\.hpp[">]/m.test(source)) {
    const header = await fetch(new URL('../lab/visualize.hpp', import.meta.url), { signal });
    if (!header.ok) throw new Error('The visualization header could not be loaded. Try again.');
    files.push({ filename: 'visualize.hpp', contents: await header.text() });
  }
  const response = await fetch('https://godbolt.org/api/compiler/g141/compile', {
    method: 'POST',
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      source,
      files,
      bypassCache: 2,
      allowStoreCodeDebug: false,
      options: {
        userArguments: '-std=c++23 -pthread',
        compilerOptions: { executorRequest: true },
        filters: { execute: true },
      },
    }),
  });
  if (!response.ok)
    throw new Error(
      response.status === 429
        ? 'Compiler Explorer is busy. Wait a moment and run your code again.'
        : `Compiler Explorer returned HTTP ${response.status}. Your draft is saved in this browser. Try again.`,
    );
  const result = await response.json();
  const lines = (list) => (list || []).map((line) => line.text.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, ''));
  const build = result.buildResult;
  const diagnostics = [...lines(build?.stdout), ...lines(build?.stderr)];
  if (!result.didExecute) {
    diagnostics.push(...lines(result.stdout), ...lines(result.stderr));
    return { label: 'Build failed', diagnostics, stdout: [], stderr: [], executed: false };
  }
  if (result.truncated) diagnostics.push('The compiler service truncated the program output.');
  return {
    label: result.timedOut ? 'Timed out' : result.code === 0 ? 'Finished' : 'Program stopped',
    code: result.code,
    diagnostics,
    stdout: lines(result.stdout),
    stderr: lines(result.stderr),
    executed: true,
  };
}

export function runBundled(topic, signal) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./run-worker.mjs', import.meta.url), { type: 'module' });
    const stdout = [],
      stderr = [];
    function close() {
      signal.removeEventListener('abort', abort);
      worker.terminate();
    }
    function abort() {
      close();
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data: { type, value } }) => {
      if (type === 'stdout') stdout.push(value);
      if (type === 'stderr') stderr.push(value);
      if (type === 'complete') {
        close();
        resolve({ label: 'Finished', code: 0, diagnostics: [], executed: true, stdout, stderr });
      }
      if (type === 'error') {
        close();
        reject(new Error(value));
      }
    };
    worker.onerror = () => {
      close();
      reject(new Error('The bundled example could not start. Reload the page and try again.'));
    };
    worker.postMessage({ lessonId: topic.id, threaded: topic.threading });
  });
}
