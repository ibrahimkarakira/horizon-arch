import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSources } from '../scripts/check-sources.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (...parts) => readFile(join(root, ...parts), 'utf8');
const PAGE = ['src', 'content', 'docs', 'about', 'comparison.mdx'];
const REPOS = [
  'humanlayer/12-factor-agents',
  'nibzard/awesome-agentic-patterns',
  'adr/madr',
  'architecture-decision-record/architecture-decision-record',
];

test('comparison page is published, passes the citation check and has the required sections', async () => {
  const page = await read(...PAGE);
  assert.doesNotMatch(page, /^draft:\s*true/m);
  assert.deepEqual(checkSources(page, 'comparison.mdx'), []);
  for (const heading of ['What each project does', 'Where horizon-arch differs', 'Where it does not differ', 'What we do not claim', 'Link instead of duplicating', 'Corrections']) {
    assert.match(page, new RegExp(`^## ${heading}$`, 'm'), heading);
  }
});

test('every compared repository has a table row with stars, last push date and a footnoted source', async () => {
  const page = await read(...PAGE);
  for (const repo of REPOS) {
    const row = page.split('\n').find((l) => l.startsWith('|') && l.includes(`github.com/${repo})`));
    assert.ok(row, `row for ${repo}`);
    const cells = row.split('|').map((c) => c.trim());
    assert.match(cells[2], /^\d{1,3}(,\d{3})*$/, `${repo} stars`);
    assert.match(cells[3], /^\d{4}-\d{2}-\d{2}$/, `${repo} last push`);
    assert.match(row, /\[\^[^\]]+\]/, `${repo} cites its API source`);
  }
});

test('every claim about another project ("does not" included) cites a source, and the page invites corrections through an issue link', async () => {
  const page = await read(...PAGE);
  // The claims about other projects live in these two sections; each bullet must cite its source.
  const section = (h) => page.split(`\n## ${h}\n`)[1].split('\n## ')[0];
  const bullets = ['Where horizon-arch differs', 'Where it does not differ'].flatMap((h) => section(h).split('\n').filter((l) => l.startsWith('- ')));
  assert.ok(bullets.length >= 8, `found ${bullets.length} bullets`);
  for (const line of bullets) {
    assert.match(line, /\[\^[^\]]+\]/, `uncited "does not": ${line.slice(0, 80)}`);
  }
  assert.match(page, /https:\/\/github\.com\/ibrahimkarakira\/horizon-arch\/issues\/new/);
});

// Reads the built site, so `npm run build` must run first (scripts/check.mjs does that).
test('built comparison page exists and is in the sidebar', async () => {
  const html = await read('dist', 'about', 'comparison', 'index.html');
  const start = html.indexOf('aria-label="Main"');
  assert.ok(start > -1, 'sidebar nav present');
  assert.ok(html.slice(start, html.indexOf('</nav>', start)).includes('href="/about/comparison/"'));
});
