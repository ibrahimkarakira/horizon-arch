import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adrSchema } from '../schema/adr.schema.mjs';
import { readFrontmatter } from '../scripts/validate-adrs.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

// Paths of every issue, as dotted strings ("swap_cost.behaviour_risk").
const issuePaths = (data) => {
  const result = adrSchema.safeParse(data);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

const template = await read('templates/adr-swap-cost.md');
const values = {
  NNN: '001', TITLE: 'Put the model behind a port', STATUS: 'proposed', DATE: '2026-12-03',
  DEPENDENCY_KIND: 'model', DEPENDENCY_NAME: 'example-chat-model', VENDOR_CLASS: 'hosted-api',
  EFFORT_PERSON_DAYS: '8', DATA_MIGRATION: 'none; prompts and logs are stored as plain text',
  BEHAVIOUR_RISK: 'medium', EVAL_ASSETS_REUSABLE: 'partial', LOCK_IN_1: 'tool-call format', LOCK_IN_2: 'context window size',
  REVERSIBLE_WITHIN_DAYS: '10', HALF_LIFE_ESTIMATE: 'unknown',
};
const filled = template.replace(/<([A-Z_0-9]+)>/g, (match, key) => values[key] ?? match);
const valid = readFrontmatter(filled);

test('template fails as shipped and validates once its frontmatter placeholders are filled', () => {
  assert.notDeepEqual(issuePaths(readFrontmatter(template)), []);
  assert.deepEqual(issuePaths(valid), []);
});

test('template keeps the MADR section headings', () => {
  for (const heading of ['## Context and Problem Statement', '## Considered Options', '## Decision Outcome', '## Pros and Cons of the Options']) {
    assert.ok(template.includes(heading), `missing ${heading}`);
  }
});

test('"unknown" is accepted for the day estimates', () => {
  const swap_cost = { ...valid.swap_cost, effort_person_days: 'unknown', reversible_within_days: 'unknown' };
  assert.deepEqual(issuePaths({ ...valid, swap_cost }), []);
});

for (const field of Object.keys(valid.swap_cost)) {
  test(`missing swap_cost.${field} reports its path`, () => {
    const { [field]: _, ...swap_cost } = valid.swap_cost;
    assert.ok(issuePaths({ ...valid, swap_cost }).includes(`swap_cost.${field}`));
  });
}

for (const risk of ['severe', 'unknown', 'Medium']) {
  test(`behaviour_risk "${risk}" fails`, () => {
    const swap_cost = { ...valid.swap_cost, behaviour_risk: risk };
    assert.deepEqual(issuePaths({ ...valid, swap_cost }), ['swap_cost.behaviour_risk']);
  });
}

test('missing swap_cost block and unknown swap_cost field both fail', () => {
  const { swap_cost, ...rest } = valid;
  assert.ok(issuePaths(rest).includes('swap_cost'));
  assert.ok(issuePaths({ ...valid, swap_cost: { ...swap_cost, cost_usd: 5 } }).includes('swap_cost'));
});

const runValidator = (dir) =>
  spawnSync(process.execPath, [fileURLToPath(new URL('scripts/validate-adrs.mjs', root)), dir], { encoding: 'utf8' });

test('validator exits 1 and names the file and field path of a broken ADR', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'adrs-'));
  await writeFile(join(dir, '001-good.md'), filled);
  await writeFile(join(dir, '002-bad.md'), filled.replace('behaviour_risk: medium', 'behaviour_risk: severe'));
  await writeFile(join(dir, 'index.mdx'), '---\ntitle: Index\n---\n');
  const { status, stdout, stderr } = runValidator(dir);
  assert.equal(status, 1, stdout + stderr);
  assert.match(stdout, /002-bad\.md: error: swap_cost\.behaviour_risk: /);
  assert.doesNotMatch(stdout, /001-good|index\.mdx/);
});

test('validator passes on the published ADR directory', () => {
  const { status, stdout, stderr } = runValidator('src/content/docs/adrs');
  assert.equal(status, 0, stdout + stderr);
});

// Reads the built site, so `npm run build` must run first (scripts/check.mjs does that).
test('built ADR index links to MADR, says what we add and shows the template', async () => {
  const html = await read('dist/adrs/index.html');
  assert.match(html, /href="https:\/\/adr\.github\.io\/madr\/"/);
  assert.match(html, /What we add/);
  assert.match(html, /swap_cost/);
  assert.match(html, /behaviour_risk/);
});
