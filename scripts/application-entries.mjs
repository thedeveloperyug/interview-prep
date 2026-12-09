import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tracks } from '../site/js/curriculum.mjs';
import { tradingLabs } from '../site/js/trading/catalog.mjs';

function filesIn(folder) {
  return readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(folder, entry.name);
      return entry.isDirectory() ? filesIn(path) : [path];
    })
    .sort();
}

export function publishApplicationEntries() {
  const modules = filesIn('site/js').filter((path) => path.endsWith('.mjs'));
  const runners = existsSync('dist/runner') ? filesIn('dist/runner') : [];
  const styles = filesIn('site/assets').filter((path) => path.endsWith('.css'));
  const digest = createHash('sha256');
  for (const path of [
    ...modules,
    ...styles,
    ...filesIn('site/applications'),
    ...runners.filter((p) => p.endsWith('.wasm')),
    'dist/applications/trading-session.cpp',
    'site/index.html',
  ]) {
    digest.update(path).update(readFileSync(path));
  }
  const release = digest.digest('hex').slice(0, 16);
  const version = '?v=' + release;

  // Query-versioned URLs still resolve on Pages if a learner reopens an old bookmark.
  // Stamp the module graph, including the separate worker realm and its compiled binaries.
  for (const path of modules) {
    const code = readFileSync(path, 'utf8').replace(
      /(['"])(\.{1,2}\/[^\s'"\\]+\.mjs)\1/g,
      (_, quote, url) => quote + url + version + quote,
    );
    writeFileSync(path.replace(/^site\//, 'dist/'), code);
  }
  for (const path of runners.filter((p) => p.endsWith('.mjs'))) {
    const code = readFileSync(path, 'utf8').replace(
      /(["'])((?:single|threaded)\.(?:wasm|mjs))(?:\?v=[\da-f]+)?\1/g,
      (_, quote, url) => quote + url + version + quote,
    );
    writeFileSync(path, code);
  }
  const shell = readFileSync('site/index.html', 'utf8').replace(
    /(\.\/js\/app\.mjs|\.\/assets\/[\w-]+\.css)"/g,
    '$1' + version + '"',
  );
  writeFileSync('dist/index.html', shell);

  function writeEntry(path, hash) {
    const root = '../'.repeat(path.split('/').length);
    const url = root + '?v=' + release + '#/' + hash;
    mkdirSync('dist/' + path, { recursive: true });
    writeFileSync(
      'dist/' + path + '/index.html',
      `<!doctype html><html lang="en"><meta charset="utf-8"><title>Interview Prep</title><script>location.replace(${JSON.stringify(url)})</script><a href="${url}">Open the learning workspace</a></html>\n`,
    );
  }
  writeEntry('applications', 'cpp/applications');
  for (const lab of tradingLabs) {
    writeEntry('applications/' + lab.id, 'cpp/applications/' + lab.id);
    writeEntry('applications/' + lab.id + '/code', 'cpp/applications/' + lab.id + '/code');
  }
  for (const track of tracks.filter(t => ['cpp','os'].includes(t.id))) {
    writeEntry(track.id, track.id);
    for (const chapter of track.chapters) {
      const chapterPath = track.id + '/chapter/' + chapter.id;
      writeEntry(chapterPath, chapterPath);
      for (const lesson of chapter.lessons) {
        const lessonPath = track.id + '/lesson/' + lesson.id;
        writeEntry(lessonPath, lessonPath);
        for (const [i] of lesson.concepts.entries()) {
          const target = lessonPath + '/' + (i+1);
          writeEntry(target, target);
        }
      }
    }
  }

}
