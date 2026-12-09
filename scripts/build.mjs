import { buildTrackFilms } from './track-films.mjs';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { lessons } from '../site/js/curriculum.mjs';

import { conceptProgram, examples } from '../site/js/examples/index.mjs';
import { questions } from '../site/js/interview.mjs';
import { publishApplicationEntries } from './application-entries.mjs';
import { tradingSource } from './trading-source.mjs';
import { tradingLabs, sourceFile } from '../site/js/trading/catalog.mjs';
import { osQuestions } from '../site/js/os-curriculum.mjs';
const illustratedTrack = topic => ['cpp','os'].includes(topic.track.id);
import { stories } from '../site/js/stories/index.mjs';
import { checkPixelReplay } from './check-pixel-replay.mjs';
import { hasFilm, filmSvg } from '../site/js/scene-films.mjs';
import { conceptGraph } from '../site/js/concept-graph.mjs';
import { purposes } from '../site/js/stories/purposes.mjs';
import { boards } from '../site/js/stories/boards.mjs';
import { infographicSvg } from '../site/js/infographics.mjs';
import { visualGuide, validateVisualGuides, guideRevision } from '../site/js/visual-guides/index.mjs';

function verifyWalkthrough(topic) {
  const scenes = stories[topic.id]?.scenes;
  const diagrams = boards[topic.id];
  if (purposes[topic.id]?.length !== topic.concepts.length) throw new Error('Missing use case: ' + topic.id);
  if (scenes?.length !== topic.concepts.length || diagrams?.length !== scenes.length) {
    throw new Error(`Missing concept walkthrough: ${topic.id}`);
  }
  for (const [i, scene] of scenes.entries()) {
    const model = diagrams[i];
    if (topic.id === 'threads' && i === 0 && model === null && scene.steps.length === 7) continue;
    if (scene.steps.length < 3 || model?.frames.length !== scene.steps.length ||
        model.frames.some(frame => frame.length !== model.regions.length)) {
      throw new Error(`Diagram and narration disagree: ${topic.id} / ${scene.title}`);
    }
  }
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed with status ${result.status}`);
}

const ids = new Set();
for (const topic of lessons) {
  if (ids.has(topic.id) || !/^[a-z0-9-]+$/.test(topic.id)) {
    throw new Error(`Invalid or repeated lesson ID: ${topic.id}`);
  }
  ids.add(topic.id);
  if (illustratedTrack(topic)) {
    verifyWalkthrough(topic);
    for (const [name, explanation] of topic.concepts) {
      const parts = explanation.split('\n\n');
      if (parts.length !== 3 || parts.some(part => !part.trim())) {
        throw new Error('Missing beginner explanation, example or technical detail: ' + topic.id + ' / ' + name);
      }
    }
  }
  if (examples[topic.id]?.length !== topic.concepts.length) throw new Error('Missing program: ' + topic.id);
  if (topic.concepts.length < 3 || topic.flow.length < 3 || !topic.code.includes('int main()')) {
    throw new Error(`Incomplete lesson: ${topic.id}`);
  }
}

const questionIds = new Set();
for (const [trackId, bank] of [['cpp',questions],['os',osQuestions]]) for (const question of bank) {
  const [lessonId, number] = question.path.split('/');
  const lesson = lessons.find(item => item.id === lessonId && item.track.id === trackId);
  if (!lesson || (number && !lesson.concepts[Number(number)-1]) || questionIds.has(question.id) || !question.answer.trim()) {
    throw new Error('Invalid interview question or practice link: ' + question.id);
  }
  questionIds.add(question.id);
}
const programs = [...lessons];
for (const lab of tradingLabs) {
  if (ids.has(lab.id)) throw new Error('Duplicate lab ID: ' + lab.id);
  ids.add(lab.id);
  for (const [, path] of lab.links) {
    const [lessonId, index] = path.split('/');
    if (!lessons.find(item => item.track.id === 'cpp' && item.id === lessonId)?.concepts[Number(index)-1])
      throw new Error('Invalid related concept: ' + lab.id + ' / ' + path);
  }
  programs.push({ id: lab.id, threading: !!lab.threading, code: tradingSource(lab) });
}
for (const topic of lessons) {
  const sources = new Set();
  for (const [i] of topic.concepts.entries()) {
    const program = conceptProgram(topic, i);
    if (sources.has(program.code)) throw new Error('Repeated concept program in ' + topic.id);
    sources.add(program.code);
    if (program !== topic) programs.push(program);
  }
}
function generateInfographics() {
  validateVisualGuides(lessons);
  mkdirSync('dist/infographics', { recursive: true });
  const entries = [];
  const illustrated = lessons.filter(illustratedTrack);
  for (const topic of illustrated) {
    for (const [index, [name]] of topic.concepts.entries()) {
      const stem = topic.id + '-' + (index + 1);
      const wide = stem + '.svg', mobile = stem + '-mobile.svg';
      writeFileSync('dist/infographics/' + wide, infographicSvg(topic, index));
      writeFileSync('dist/infographics/' + mobile, infographicSvg(topic, index, true));
      const guide = visualGuide(topic, index);
      entries.push({ track:topic.track.id, lesson: topic.id, concept: index + 1, name,
        story: guide.story, diagramKind: guide.diagram.kind, wide, mobile });
    }
  }
  const count = illustrated.reduce((total, topic) => total + topic.concepts.length, 0);
  if (!count || entries.length !== count) throw new Error('Incomplete infographic coverage');
  writeFileSync('dist/infographics/index.json', JSON.stringify({
    revision: guideRevision, lessonCount: illustrated.length, conceptCount: count,
    imageCount: entries.length * 2, diagramKinds: [...new Set(entries.map(e => e.diagramKind))].sort(), entries,
  }, null, 2));
  console.log('Generated ' + entries.length + ' C++ and OS infographics in desktop and mobile sizes across ' + illustrated.length + ' lessons.');
}

function copySite() {
  cpSync('site', 'dist', { recursive: true });
  const session = programs.find(program => program.id === 'trading-session');
  writeFileSync('dist/' + sourceFile(session), session.code);
}

// Useful for fast visual-content development, without compiling C++ or WebAssembly.
if (process.argv.includes('--infographics-only')) {
  copySite();
  generateInfographics();
  buildTrackFilms(lessons);
  publishApplicationEntries();
  process.exit(0);
}

mkdirSync('.build', { recursive: true });
const nativeOnly = process.argv.includes('--native-only');
if (nativeOnly) {
  const source = '.build/check-example.cpp';
  const executable = '.build/check-example';
  for (const topic of programs) {
    writeFileSync(source, topic.code + '\n');
    console.log(`Checking ${topic.id}`);
    run(process.env.CXX || 'g++', ['-Isite/lab', '-std=c++23', '-Wall', '-Wextra', '-pthread', source, '-o', executable]);
    const result = spawnSync(executable, { encoding: 'utf8', timeout: 5000 });
    if (result.status !== 0 || !result.stdout.trim()) {
      throw new Error(`Example failed (${topic.id}): ${result.error || result.stderr}`);
    }
  }
  checkPixelReplay(lessons.find(topic => topic.id === 'threads'), process.env.CXX || 'g++');
  console.log(`Verified ${programs.length} individual example programs.`);
  process.exit(0);
}

copySite();
generateInfographics();
buildTrackFilms(lessons);
mkdirSync('dist/diagrams', { recursive: true });
for (const [id, story] of Object.entries(stories)) {
  story.scenes.forEach((scene, i) => {
    const path = `dist/diagrams/${id}-${i+1}`;
    if (hasFilm(id,i)) {
      const graphic = filmSvg(id,i,scene,{animate:true,asset:name =>
        'data:image/webp;base64,'+readFileSync('site/assets/'+name+'.webp').toString('base64')});
      writeFileSync(path+'.svg',graphic);
      writeFileSync(path+'-mobile.svg',graphic);
      return;
    }
    writeFileSync(path+'.svg', conceptGraph(scene, 0, true, false, boards[id][i]));
    writeFileSync(path+'-mobile.svg', conceptGraph(scene, 0, true, true, boards[id][i]));
  });
}
mkdirSync('dist/runner', { recursive: true });

for (const [runner, threads] of [['single', false], ['threaded', true]]) {
  const group = programs.filter(topic => !topic.native && topic.threading === threads);
  const headers = new Set(['#include <cstdio>', '#include <string_view>']);
  const implementations = [];
  const commands = [];
  for (const [index, topic] of group.entries()) {
    const separator = topic.code.indexOf('\n\n');
    if (separator === -1) throw new Error(`Missing source: ${topic.id}`);
    topic.code.slice(0, separator).split('\n').forEach(header => headers.add(header));
    // Isolate symbols from lesson programs. Only the true program entry point gets the C++ implicit return.
    const program = topic.code.slice(separator + 2)
      .replace('int main()', 'int run()')
      .replace(/}\s*$/, '\n    return 0;\n}');
    implementations.push(`namespace lesson_${index} {\n${program}\n}`);
    commands.push(`    if (id == "${topic.id}") return finish(lesson_${index}::run());`);
  }
  const sourcePath = `.build/${runner}.cpp`;
  writeFileSync(sourcePath, `${[...headers].join('\n')}

${implementations.join('\n\n')}

int finish(int status) {
    if (status == 0) std::puts("__INTERVIEW_PREP_COMPLETE__");
    return status;
}

int main(int argc, char** argv) {
    if (argc != 2) return 2;
    std::string_view id = argv[1];
${commands.join('\n')}
    return 3;
}
`);
  const threadFlags = threads ? ['-pthread', '-sPTHREAD_POOL_SIZE=3', '-sPROXY_TO_PTHREAD'] : [];
  run('em++', ['-Isite/lab', '-std=c++23', '-O2', '-fexceptions', '-sMODULARIZE', '-sENVIRONMENT=worker', '-sEXIT_RUNTIME=1',
    '-sINCOMING_MODULE_JS_API=arguments,print,printErr,onAbort', ...threadFlags, sourcePath, '-o', `dist/runner/${runner}.mjs`]);
}

publishApplicationEntries();
