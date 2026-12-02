import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSources } from '../scripts/check-sources.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (...parts) => readFile(join(root, ...parts), 'utf8');
const DIR = ['src', 'content', 'docs', 'principles'];
const SLUGS = [
  'port-between-model-and-product',
  'prompts-as-versioned-data',
  'own-your-eval-set',
  'model-neutral-data',
  'record-swap-cost-at-decision-time',
  'swap-drill-on-the-calendar',
  'interface-changes-first',
];

for (const [i, slug] of SLUGS.entries()) {
  test(`principle ${i + 1} (${slug}) has a statement, a cited rationale, a yes/no violation test and the layer it protects`, async () => {
    const page = await read(...DIR, `${slug}.mdx`);
    assert.doesNotMatch(page, /^draft:\s*true/m);
    assert.match(page, new RegExp(`^sidebar:\\s*\\n\\s+order: ${i + 1}$`, 'm'));
    assert.deepEqual(checkSources(page, `${slug}.mdx`), []);
    assert.ok((page.match(/^\[\^[^\]]+\]:/gm) ?? []).length >= 1, 'at least one source');
    for (const heading of ['Statement', 'Rationale', 'Violation test', 'Layer it protects']) {
      assert.match(page, new RegExp(`^## ${heading}$`, 'm'), heading);
    }
    // The violation test is one bold question answerable yes or no, and says which answer is the violation.
    assert.match(page, /^## Violation test\n\n\*\*(Is|Are|Does|Do|Can|Has|Have|Would|Did)\b[^*\n]+\?\*\*\n\n(Yes|No) means the principle is violated\./m);
    assert.match(page, /\]\(\/framework\/layers\/\)/);
  });
}

test('principles index lists all seven with their violation test and layer, linking each page', async () => {
  const index = await read(...DIR, 'index.mdx');
  assert.deepEqual(checkSources(index, 'index.mdx'), []);
  assert.match(index, /^\| # \| Principle \| Violation test \| Layer it protects \|$/m);
  for (const [i, slug] of SLUGS.entries()) {
    const page = await read(...DIR, `${slug}.mdx`);
    const question = page.match(/^## Violation test\n\n\*\*([^*]+)\*\*/m)[1];
    const row = index.split('\n').find((l) => l.startsWith(`| ${i + 1} |`));
    assert.ok(row, `row ${i + 1}`);
    assert.ok(row.includes(`](/principles/${slug}/)`), `${slug} linked`);
    assert.ok(row.includes(question), `${slug} question copied verbatim`);
  }
});

// Reads the built site, so `npm run build` must run first (scripts/check.mjs does that).
test('built sidebar lists the principles group with all seven pages in order', async () => {
  const page = await read('dist', 'principles', 'index.html');
  // Only the sidebar <nav>: the index page's own table also links all seven in order.
  const start = page.indexOf('aria-label="Main"');
  assert.ok(start > -1, 'sidebar nav present');
  const html = page.slice(start, page.indexOf('</nav>', start));
  const positions = SLUGS.map((slug) => html.indexOf(`href="/principles/${slug}/"`));
  for (const [i, p] of positions.entries()) assert.ok(p > -1, SLUGS[i]);
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
});
