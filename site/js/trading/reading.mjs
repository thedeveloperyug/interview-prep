import { escape, highlight, icon } from '../ui.mjs';

// Source anchors use the downloadable file, including the assembled engine.
export function sourceRange(source, needle, count = 1) {
  const offset = source.indexOf(needle);
  if (offset < 0 || source.indexOf(needle, offset + needle.length) !== -1) return;
  const start = source.lastIndexOf('\n', offset - 1) + 1;
  const number = source.slice(0, start).split('\n').length;
  const lines = source.slice(start).split('\n').slice(0, count);
  return { start, end: start + lines.join('\n').length, number, lines };
}

function codeStop(step, i, source) {
  const range = sourceRange(source, step.needle, step.lines);
  if (!range) throw new Error('Missing code anchor: ' + step.title);
  const { number, lines } = range;
  const lineLabel =
    lines.length === 1 ? 'Line ' + number : 'Lines ' + number + '–' + (number + lines.length - 1);
  const commonIndent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.search(/\S/)));
  const excerpt = lines.map((line) => line.slice(commonIndent)).join('\n');
  return `<details class="source-stop" ${i === 0 ? 'open' : ''}><summary><span>${escape(step.title)}</span><small>${lineLabel}</small></summary>
    <p>${escape(step.explain)}</p><pre><code>${highlight(excerpt)}</code></pre>
    <p class="code-consequence">${escape(step.example)}</p>
    <button type="button" class="source-jump" data-step="${i}">${icon('code', 14)} Show in editor</button><span class="line-message" role="status"></span></details>`;
}

export function mountCodeReading(page, notes, source) {
  const guide = page.querySelector('.code-stops');
  const editor = page.querySelector('.code-input');
  guide.innerHTML = notes.steps.map((step, i) => codeStop(step, i, source)).join('');
  const experiment = notes.experiment;
  const practice = page.querySelector('.trade-experiment');
  practice.innerHTML = `<div class="eyebrow">YOUR TURN</div><h2>Change one thing</h2><p>${escape(experiment.task)}</p>
    ${experiment.from && experiment.to ? `<div class="experiment-edit"><div><small>Original</small><code>${escape(experiment.from)}</code></div><div><small>Try this</small><code>${escape(experiment.to)}</code></div></div>` : ''}
    <p><strong>Predict before running.</strong> ${escape(experiment.prediction)}</p>
    ${experiment.from ? '<button type="button" class="source-jump experiment-jump">Find the edit in the playground</button><span class="line-message" role="status"></span>' : ''}
    <details class="experiment-result"><summary>Check the expected result</summary><p>${escape(experiment.result)}</p></details>`;

  function select(button, range) {
    const status = button.nextElementSibling;
    if (!range) {
      status.textContent = 'This line has changed in your draft. The starter excerpt is shown above.';
      return;
    }
    status.textContent = '';
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(range.start, range.end);
    const lineHeight = parseFloat(getComputedStyle(editor).lineHeight);
    editor.scrollTop = Math.max(0, (range.number - 3) * lineHeight);
    editor.dispatchEvent(new Event('scroll'));
    editor.scrollIntoView({ block: 'center' });
  }
  guide.onclick = (event) => {
    const button = event.target.closest('button[data-step]');
    if (!button) return;
    const step = notes.steps[Number(button.dataset.step)];
    select(button, sourceRange(editor.value, step.needle, step.lines));
  };
  const findEdit = practice.querySelector('.experiment-jump');
  if (findEdit) findEdit.onclick = () => select(findEdit, sourceRange(editor.value, experiment.from));
}
