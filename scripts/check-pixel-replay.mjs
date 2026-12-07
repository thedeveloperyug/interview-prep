import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { readRun } from '../site/js/replay.mjs';

// A gap and an overlap distinguish observed writes from a replay of the starter
// schedule. Worker ordering is deliberately left up to the implementation.
export function checkPixelReplay(topic, compiler) {
  const source = topic.code
    .replace('"A", 0, 2', '"A", 1, 3')
    .replace('shade + 10', 'shade + 20');
  const path = '.build/edited-photo.cpp';
  const binary = '.build/edited-photo';
  writeFileSync(path, source);
  const build = spawnSync(compiler, ['-std=c++23', '-pthread', '-Isite/lab', path, '-o', binary], { encoding: 'utf8' });
  assert.equal(build.status, 0, build.stderr);
  const program = spawnSync(binary, { encoding: 'utf8', timeout: 5000 });
  assert.equal(program.status, 0, program.stderr);
  const lines = text => text.trimEnd().split('\n');
  const { records, output } = readRun({
    executed: true, code: program.status, diagnostics: [], stdout: lines(program.stdout), stderr: lines(program.stderr),
  });
  const workers = new Map(records.filter(([type]) => type === 'start').map(([,id,name]) => [id,name]));
  const writes = records.filter(([type]) => type === 'write').map(([,id,index]) => [workers.get(id),index]).sort();
  assert.deepEqual(writes, [['A',1],['A',2],['B',2],['B',3]]);
  assert.deepEqual(records.find(([type,key]) => type === 'cells' && key === 'Image read')[2], ['10','40','70','60']);
  assert.match(output, /Brightened pixels: 10 40 70 60/);
  assert.doesNotMatch(output, /@study/);
}
