import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { checkSources } from '../scripts/check-sources.mjs';
import { lifetimes, parseCsv, spread } from '../scripts/model-halflife.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const ESSAY = 'src/content/docs/essays/001-design-for-the-swap.mdx';
const DIAGRAM = 'diagrams/half-life-layers.svg';
const WORDS_PER_MINUTE = 200;
// Numbers the essay may state that are not computed from the CSV, each with the footnote that backs it.
const CITED = new Map([['60', 'anthropic']]);

const read = (path) => readFile(`${root}${path}`, 'utf8');

// The text a reader sees: no frontmatter, imports, MDX comments, HTML tags, footnote definitions or link targets.
const readable = (page) => page
  .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  .replace(/^import .*$/gm, '')
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
  .replace(/^\[\^[^\]]+\]:.*$/gm, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\]\([^)]*\)/g, ']')
  .replace(/\[\^[^\]]+\]/g, '');

const dataset = async () => {
  const rows = parseCsv(await read('data/model-lifetimes.csv'));
  const { included } = lifetimes(rows);
  const s = spread(included.map((x) => x.days));
  const vendors = [...new Set(rows.map((r) => r.vendor))];
  const perVendor = vendors.map((v) => spread(included.filter((x) => x.vendor === v).map((x) => x.days)).median);
  return { rows, included, s, vendors, perVendor };
};

test('essay 1 is a draft with the framework, ADR and scoreboard links and a "what would change my mind" section', async () => {
  const page = await read(ESSAY);
  assert.match(page, /^---\r?\ntitle: Design for the swap\r?\n/);
  assert.match(page, /^draft: true$/m, 'prose is Ibrahim\'s, so the page stays a draft until he writes it');
  assert.ok(page.includes("import HalfLifeLayers from '../../../../diagrams/half-life-layers.svg';"));
  assert.match(page, /<figure class="diagram">\s*<HalfLifeLayers \/>\s*<figcaption>[^<]{40,}/);
  for (const link of ['/framework/model-half-life/', '/framework/layers/', '/adrs/', '/scoreboard/']) {
    assert.ok(page.includes(`](${link})`), `links to ${link}`);
  }
  const mind = page.split(/^## What would change my mind$/m)[1]?.split(/^## /m)[0] ?? '';
  assert.ok(readable(mind).trim().split(/\s+/).length >= 40, 'a "what would change my mind" paragraph');
  for (const heading of ['The problem', 'Model Half-Life', 'Six layers', 'Three consequences', 'What this repo will and will not do']) {
    assert.match(page, new RegExp(`^## ${heading}`, 'm'), `section "${heading}"`);
  }
});

test('essay 1 states its reading time from its own word count', async () => {
  const page = await read(ESSAY);
  const words = readable(page).split(/\s+/).filter((w) => /\w/.test(w)).length;
  const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  assert.ok(page.includes(`Reading time: about ${minutes} minute${minutes === 1 ? '' : 's'} (${WORDS_PER_MINUTE} words a minute).`),
    `expected "Reading time: about ${minutes} minutes" for ${words} words`);
});

test('essay 1 has at least 6 footnoted sources and passes the citation check once published', async () => {
  const page = await read(ESSAY);
  const defs = page.match(/^\[\^[^\]]+\]:/gm) ?? [];
  assert.ok(defs.length >= 6, `${defs.length} footnotes`);
  assert.deepEqual(checkSources(page.replace(/^draft: true\r?\n/m, ''), ESSAY), []);
});

test('every number in essay 1 comes from the D09 dataset or a cited page', async () => {
  const page = await read(ESSAY);
  const { rows, included, s, perVendor } = await dataset();
  const allowed = new Set([rows.length, included.length, s.median, s.q1, s.q3, ...perVendor].map(String));
  const prose = readable(page).replace(/^Reading time:.*$/m, '');
  for (const n of prose.match(/\d+(?:\.\d+)?/g) ?? []) {
    if (CITED.has(n)) {
      assert.ok(page.includes(`[^${CITED.get(n)}]:`), `${n} needs footnote [^${CITED.get(n)}]`);
      continue;
    }
    assert.ok(allowed.has(n), `"${n}" is neither computed from data/model-lifetimes.csv nor on the cited list`);
  }
  for (const stated of [`n = ${included.length}`, `${s.median} days`]) assert.ok(page.includes(stated), `states "${stated}"`);
});

test('half-life-layers.svg is labelled, uses palette colours only and draws the dataset median', async () => {
  const svg = await read(DIAGRAM);
  const { included, s } = await dataset();
  assert.match(svg, /<svg[^>]*role="img"[^>]*aria-labelledby="half-life-layers-title half-life-layers-desc"/);
  assert.match(svg, /<title id="half-life-layers-title">[^<]+<\/title>/);
  assert.match(svg, /<desc id="half-life-layers-desc">[^<]+<\/desc>/);
  for (const layer of ['Model', 'Instructions and prompts', 'Tool and API interface', 'Data and memory', 'Evaluation assets', 'Human process']) {
    assert.ok(svg.includes(`>${layer}<`), `layer "${layer}"`);
  }
  assert.ok(svg.includes(`${s.median} days`) && svg.includes(`n = ${included.length}`), 'model row carries the dataset median and its n');
  const bare = svg.replace(/var\(--ha-[\w-]+, #[0-9a-f]{6}\)/gi, '').match(/#[0-9a-f]{3,6}\b/gi);
  assert.equal(bare, null, String(bare));
});
