import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { adrSchema } from '../schema/adr.schema.mjs';
import { readFrontmatter } from '../scripts/validate-adrs.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const source = await read('src/content/docs/adrs/001-model-behind-a-port.md');
const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
const section = (heading) => body.split(`\n## ${heading}\n`)[1]?.split(/\n## /)[0] ?? '';

test('ADR 001 passes the ADR schema', () => {
  const result = adrSchema.safeParse(readFrontmatter(source));
  assert.ok(result.success, JSON.stringify(result.error?.issues));
});

test('ADR 001 says in its first line that the system is invented', () => {
  const first = body.split(/\r?\n/).find((line) => line.trim());
  assert.match(first, /invented/i);
});

// A line of prose that carries a number must cite it or say it is invented. Skipped: headings,
// footnote definitions, the Mermaid block and the ADR's own id.
test('every number in ADR 001 is cited or labelled "invented for illustration"', () => {
  const prose = body.replace(/```mermaid[\s\S]*?```/, '').split(/\r?\n/)
    .filter((line) => !/^#|^\[\^/.test(line))
    .map((line) => line.replace(/ADR[- ]0*1\b|ADR 001|\b001\b/g, ''));
  const unlabelled = prose.filter((line) => /\d/.test(line.replace(/\[\^[^\]]+\]/g, '')) && !/invented for illustration|\[\^[^\]]+\]/i.test(line));
  assert.deepEqual(unlabelled, []);
});

test('ADR 001 rejects at least two options and compares their swap cost', () => {
  const options = section('Pros and Cons of the Options').split(/\n### /).slice(1);
  const rejected = options.filter((o) => !/^Chosen\b|\(chosen\)/i.test(o));
  assert.ok(rejected.length >= 2, `rejected options: ${rejected.length}`);
  for (const option of rejected) assert.match(option, /Swap cost compared:/, option.split('\n')[0]);
});

test('ADR 001 renders the committed Mermaid source diagrams/adr-001.mmd', async () => {
  const mmd = (await read('diagrams/adr-001.mmd')).trim();
  const block = body.match(/```mermaid\r?\n([\s\S]*?)```/);
  assert.ok(block, 'no mermaid block in the page');
  assert.equal(block[1].trim().replace(/\r\n/g, '\n'), mmd.replace(/\r\n/g, '\n'));
});

// Reads the built site, so `npm run build` must run first (scripts/check.mjs does that).
test('built ADR 001 page carries the Mermaid block for client-side rendering', async () => {
  const html = await read('dist/adrs/001-model-behind-a-port/index.html');
  assert.match(html, /<pre class="mermaid"[^>]*>\s*flowchart/);
  assert.match(html, /invented/i);
});
