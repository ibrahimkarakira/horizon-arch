// 2030 batch 1 (issue #21): five published 2030 forecasts and the writing guide they follow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { buildScoreboard, loadPredictions } from '../scripts/scoreboard.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (...parts) => readFile(join(root, ...parts), 'utf8');
const ids = ['P2030-001', 'P2030-002', 'P2030-003', 'P2030-004', 'P2030-005'];

const load = async () => Promise.all(ids.map(async (id) => parse(await read('predictions', `${id}.yml`))));

test('published 2030 predictions: exactly P2030-001 to P2030-005', async () => {
  const files = (await readdir(join(root, 'predictions'))).filter((f) => f.startsWith('P2030-'));
  assert.deepEqual(files.sort(), ids.map((id) => `${id}.yml`));
});

// The validator owns the schema, id-matches-filename and vague-word rules; a warning fails here.
test('the validator passes predictions/ with no errors and no vague-word warnings', () => {
  const script = join(root, 'scripts', 'validate-predictions.mjs');
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, join(root, 'predictions')], { cwd: root, encoding: 'utf8' });
  assert.equal(status, 0, stdout + stderr);
  assert.match(stdout, /0 errors, 0 warnings/);
});

test('each 2030 prediction is an open forecast with a sourced basis and a URL to resolve against', async () => {
  for (const p of await load()) {
    assert.equal(p.horizon, 2030, p.id);
    assert.equal(p.status, 'open', p.id);
    assert.notEqual(p.kind, 'structural', p.id);
    assert.ok(p.assumptions.length >= 2, p.id);
    assert.match(p.probability_basis, /Reference class:/, p.id);
    assert.match(p.probability_basis, /Base rate:/, p.id);
    assert.match(p.resolution_source, /https:\/\/\S+/, `${p.id}: resolution_source needs a URL to load`);
  }
});

test('an assumption two predictions share is declared in both', async () => {
  const predictions = await load();
  for (const p of predictions) {
    for (const a of p.assumptions) {
      for (const other of a.statement.match(/P2030-\d{3}/g) ?? []) {
        const twin = predictions.find((q) => q.id === other);
        assert.ok(twin, `${p.id} ${a.id} names unknown ${other}`);
        assert.ok(twin.assumptions.some((b) => b.statement.includes(p.id)), `${other} must declare the assumption shared with ${p.id}`);
      }
    }
  }
});

test('the scoreboard counts five open 2030 predictions', async () => {
  const { scoreboard } = buildScoreboard(await loadPredictions(join(root, 'predictions')), '2026-12-11');
  assert.equal(scoreboard.counts.by_horizon['2030'].total, 5);
  assert.equal(scoreboard.counts.by_horizon['2030'].open, 5);
});

test('docs/writing-predictions.md cites its primary reference on resolution criteria', async () => {
  const guide = await read('docs', 'writing-predictions.md');
  assert.match(guide, /https:\/\/www\.metaculus\.com\/question-writing\//);
  assert.match(guide, /probability_basis/);
});
