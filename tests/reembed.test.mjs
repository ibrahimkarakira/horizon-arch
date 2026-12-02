// Re-embedding cost worksheet (issue #30): scripts/reembed-cost.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { reembedCost } from '../scripts/reembed-cost.mjs';

const script = fileURLToPath(new URL('../scripts/reembed-cost.mjs', import.meta.url));

// Hand check: 1,000,000 x 500 = 500,000,000 tokens; 500 x $0.02 = $10.00; 500,000,000 / 1,000,000 per minute = 500 minutes.
test('example A: one million short items at $0.02 per million tokens', () => {
  assert.deepEqual(reembedCost({ items: 1_000_000, tokensPerItem: 500, pricePerMillion: 0.02, tokensPerMinute: 1_000_000 }),
    { tokens: 500_000_000, cost: 10, minutes: 500 });
});

// Hand check: 250,000 x 1,200 = 300,000,000 tokens; 300 x $0.13 = $39.00; 300,000,000 / 500,000 per minute = 600 minutes.
test('example B: a quarter of a million long items at $0.13 per million tokens', () => {
  assert.deepEqual(reembedCost({ items: 250_000, tokensPerItem: 1_200, pricePerMillion: 0.13, tokensPerMinute: 500_000 }),
    { tokens: 300_000_000, cost: 39, minutes: 600 });
});

test('rejects a missing, negative or non-numeric input, and a zero throughput', () => {
  const ok = { items: 1, tokensPerItem: 1, pricePerMillion: 0, tokensPerMinute: 1 };
  for (const bad of [{ items: -1 }, { tokensPerItem: 'x' }, { pricePerMillion: undefined }, { tokensPerMinute: 0 }]) {
    assert.throws(() => reembedCost({ ...ok, ...bad }), RangeError, JSON.stringify(bad));
  }
});

test('the CLI prints tokens, cost and time for example A', () => {
  const run = spawnSync(process.execPath, [script, '--items', '1000000', '--tokens-per-item', '500', '--price-per-million', '0.02', '--tokens-per-minute', '1000000'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, 'tokens: 500000000\ncost: $10.00\ntime: 500.0 minutes (8.3 hours)\n');
});

test('the CLI exits 1 with usage when an input is missing', () => {
  const run = spawnSync(process.execPath, [script, '--items', '10'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /usage: node scripts\/reembed-cost\.mjs/);
});
