import { escape, highlight, icon } from './ui.mjs';
import { compileEdited, runBundled } from './compiler.mjs';
import { readRun, mountReplay } from './replay.mjs';

const draftKey = (topic) => 'interview-prep-draft:' + topic.id;

export function playgroundMarkup(topic, story, context) {
  const photo = topic.id === 'threads';
  return `<section class="playground" id="example" aria-labelledby="playground-title" tabindex="-1">
    <header class="lab-heading"><div><span class="walk-label">${icon('code', 16)} Code playground</span><h2 id="playground-title">${escape(context?.title || 'Edit and run the example')}</h2></div>
    <span class="language-name">C++23</span></header>
    ${context ? `<div class="program-picker"><label>Example to run<select class="example-select">${context.topic.concepts.map(([name], i) => `<option value="${i}" ${context.index===i?'selected':''}>${escape(name)}</option>`).join('')}<option value="-1" ${context.index===-1?'selected':''}>Full lesson example</option></select></label></div>` : ''}
    ${topic.note ? `<p class="edit-prompt">${escape(topic.note)}</p>` : ''}
    ${photo ? '<p class="edit-prompt">Try moving the split from 2 to 1 in both thread calls. The final brightness stays the same, but a different worker takes pixel 1. Then change <code>shade + 10</code> to <code>shade + 60</code> to see the photo brighten.</p>' : ''}
    <div class="playground-grid"><div class="editor-panel">
      <div class="panel-head code-head"><label for="lesson-source">${icon('code', 17)} main.cpp</label><div>
      <button type="button" class="reset-code">Reset code</button><button class="icon-button copy-button" type="button" aria-label="Copy current C++ code">${icon('copy', 16)}</button></div></div>
      <div class="edit-surface"><pre class="edit-paint" aria-hidden="true"><code></code></pre><textarea id="lesson-source" class="code-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Editable C++ source" aria-describedby="runner-info"></textarea></div>
      <div class="runner-toolbar"><span class="draft-status"></span><button type="button" class="button stop-run" hidden>Stop</button><button type="button" class="button run-button">${icon('play', 15)} Run code</button></div>
      <p id="runner-info">${topic.native ? 'Running this example sends the current code to' : 'Starter code runs in your browser. Running an edit sends your code to'} <a href="https://godbolt.org/" target="_blank" rel="noreferrer">Compiler Explorer</a>.</p>
      ${topic.files ? `<div class="companion-files"><h3>Companion files and commands</h3>${Object.entries(topic.files).map(([name,source])=>`<details><summary>${escape(name)}</summary><pre><code>${escape(source)}</code></pre></details>`).join('')}</div>` : ''}
      ${story && !topic.note ? `<details class="program-note"><summary>How this program works</summary><p>${escape(story.programNote)}</p></details>` : ''}
      ${topic.code.includes('visualize.hpp') ? '<details class="program-note"><summary>How the replay sees values</summary><p>The small <a href="./lab/visualize.hpp" download>visualize.hpp header</a> records values when the program reaches a visual observation. Keep it beside main.cpp to compile locally. Add <code>viz::watch("label", value);</code> to inspect your own value. An uninstrumented program replays its console output.</p></details>' : ''}
    </div><div class="results-panel">
      <div class="panel-head"><span>${icon('branch', 17)} Your run replay</span></div><div class="replay-host">${photo || topic.id === 'threads--3' ? '<figure class="starter-photo"><img src="./assets/earthrise.webp" alt="Earth above the lunar horizon before applying a brightness change"><figcaption>Run the filter to see which worker changes each band of the photo. <a href="https://images.nasa.gov/details/as08-14-2383">NASA</a></figcaption></figure>' : ''}<div class="replay-empty">${icon('play', 22)}<p>Run your code to see its recorded values and output.</p></div></div>
      <div class="console"><div class="console-heading">${icon('terminal', 15)} <span>OUTPUT</span><span class="run-status" role="status"></span></div><pre class="output" tabindex="0">Ready to run.</pre></div>
    </div></div>
  </section>`;
}

async function enableThreads(signal) {
  if (!navigator.serviceWorker)
    throw new Error(
      'This browser cannot start the bundled thread runner. Open the site in a browser with service worker support.',
    );
  const activation = navigator.serviceWorker
    .register('./isolation-sw.js')
    .then(() => navigator.serviceWorker.ready);
  await Promise.race([
    activation,
    new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    }),
  ]);
}

export function mountPlayground(host, topic) {
  const editor = host.querySelector('.code-input'),
    paint = host.querySelector('.edit-paint');
  const button = host.querySelector('.run-button'),
    cancel = host.querySelector('.stop-run'),
    reset = host.querySelector('.reset-code');
  const output = host.querySelector('.output'),
    status = host.querySelector('.run-status'),
    replay = host.querySelector('.replay-host');
  const empty = (message) => {
    replay.innerHTML = `<div class="replay-empty">${icon('branch', 22)}<p>${escape(message)}</p></div>`;
  };
  let controller, stopReplay, lastSource;
  try {
    editor.value = localStorage.getItem(draftKey(topic)) ?? topic.code;
  } catch {
    editor.value = topic.code;
  }
  function sync() {
    paint.firstElementChild.innerHTML = highlight(editor.value) + '\n';
    paint.scrollTop = editor.scrollTop;
    paint.scrollLeft = editor.scrollLeft;
    const changed = editor.value !== topic.code;
    reset.disabled = !changed;
    host.querySelector('.draft-status').textContent = changed ? 'Your edit' : 'Starter code';
    if (lastSource !== undefined && lastSource !== editor.value) {
      stopReplay?.();
      stopReplay = undefined;
      lastSource = undefined;
      output.textContent = 'Run the edited code to update the output.';
      status.textContent = 'Edited';
      empty('Run again to replay the current code.');
    }
  }
  sync();
  editor.oninput = () => {
    sync();
    try {
      if (editor.value === topic.code) localStorage.removeItem(draftKey(topic));
      else localStorage.setItem(draftKey(topic), editor.value);
    } catch {}
  };
  editor.onscroll = () => {
    paint.scrollTop = editor.scrollTop;
    paint.scrollLeft = editor.scrollLeft;
  };
  reset.onclick = () => {
    editor.value = topic.code;
    editor.oninput();
    editor.focus();
  };
  editor.onkeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      run();
    }
  };
  host.querySelector('.copy-button').onclick = async (event) => {
    const copy = event.currentTarget;
    try {
      await navigator.clipboard.writeText(editor.value);
      copy.setAttribute('aria-label', 'Copied current code');
      copy.innerHTML = icon('check', 17);
    } catch {
      editor.focus();
      editor.select();
    }
  };
  cancel.onclick = () => controller?.abort(new Error('Run stopped.'));
  async function run(afterReload = false) {
    if (controller) return;
    const source = editor.value,
      edited = source !== topic.code,
      remote = edited || topic.native;
    const job = new AbortController();
    controller = job;
    const timer = setTimeout(
      () => job.abort(new Error('The run timed out. You can edit the code and try again.')),
      remote ? 60000 : 15000,
    );
    button.disabled = true;
    cancel.hidden = false;
    editor.readOnly = true;
    reset.disabled = true;
    stopReplay?.();
    stopReplay = undefined;
    lastSource = source;
    status.textContent = remote ? 'Compiling…' : 'Running…';
    output.textContent = '';
    empty(remote ? 'Compiling your current source with GCC…' : 'Starting the bundled program…');
    try {
      if (!remote && topic.threading && !crossOriginIsolated) {
        if (afterReload)
          throw new Error(
            'Browser threads could not start after reload. Open the site directly in a browser that supports isolated threads.',
          );
        await enableThreads(job.signal);
        if (job.signal.aborted || !host.isConnected) return;
        sessionStorage.setItem('interview-prep-run-after-reload', topic.id);
        location.reload();
        return;
      }
      const result = remote ? await compileEdited(source, job.signal) : await runBundled(topic, job.signal);
      if (job.signal.aborted || !host.isConnected) return;
      const report = readRun(result);
      status.textContent = result.label;
      output.textContent = report.output || (result.executed ? '(No console output.)' : 'Compilation failed.');
      if (report.records.length) stopReplay = mountReplay(replay, report.records,topic.id);
      else empty('Fix the compiler errors below and run again.');
    } catch (error) {
      if (!host.isConnected) return;
      status.textContent = job.signal.aborted ? 'Stopped' : 'Run failed';
      output.textContent = job.signal.aborted
        ? job.signal.reason.message
        : error instanceof TypeError && remote
          ? 'Could not reach Compiler Explorer. Check your connection and run again.'
          : error.message;
      empty('No replay is available for this run.');
    } finally {
      clearTimeout(timer);
      controller = undefined;
      button.disabled = false;
      cancel.hidden = true;
      editor.readOnly = false;
      reset.disabled = editor.value === topic.code;
    }
  }
  button.onclick = () => run();
  return {
    run,
    destroy() {
      controller?.abort(new Error('Lesson changed.'));
      stopReplay?.();
    },
  };
}
