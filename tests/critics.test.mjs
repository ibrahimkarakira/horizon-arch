import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { checkSources } from '../scripts/check-sources.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (...parts) => readFile(join(root, ...parts), 'utf8');

test('challenge issue form has the required top-level keys and unique ids', async () => {
  const form = parse(await read('.github', 'ISSUE_TEMPLATE', 'challenge.yml'));
  for (const key of ['name', 'description', 'body']) assert.ok(form[key], key);
  const ids = form.body.filter((f) => f.type !== 'markdown').map((f) => f.id);
  assert.ok(ids.every((id) => /^[A-Za-z0-9_-]+$/.test(id)), String(ids));
  assert.equal(new Set(ids).size, ids.length, String(ids));
});

test('challenge issue form requires a prediction id and an evidence URL, and asks for the assumption and a probability', async () => {
  const form = parse(await read('.github', 'ISSUE_TEMPLATE', 'challenge.yml'));
  const field = (id) => form.body.find((f) => f.id === id);
  for (const id of ['prediction-id', 'evidence-url']) {
    assert.equal(field(id)?.type, 'input', id);
    assert.equal(field(id).validations?.required, true, id);
  }
  for (const id of ['assumption', 'proposed-probability', 'argument']) assert.ok(field(id), id);
  assert.match(field('prediction-id').attributes.placeholder, /^P(2030|2050|2100)-\d{3}$/);
});

test('critics page is published, passes the citation check and states the process', async () => {
  const page = await read('src', 'content', 'docs', 'critics.mdx');
  assert.doesNotMatch(page, /^draft:\s*true/m);
  assert.deepEqual(checkSources(page, 'critics.mdx'), []);
  assert.match(page, /48 hours/);
  for (const heading of ['What counts as a valid challenge', 'What happens next', 'How credit works', 'How revisions are logged', 'Worked example (synthetic)']) {
    assert.match(page, new RegExp(`^## ${heading.replace(/[()]/g, '\\$&')}$`, 'm'), heading);
  }
  // No money is offered until Ibrahim decides; the page must not promise any.
  assert.doesNotMatch(page, /\$\s?\d/);
});

test('CONTRIBUTING points challengers to the guide and the form', async () => {
  const text = await read('CONTRIBUTING.md');
  assert.match(text, /\/critics\//);
  assert.match(text, /template=challenge\.yml/);
});

// Reads the built site, so `npm run build` must run first (scripts/check.mjs does that).
test('built critics page exists and links the challenge form', async () => {
  const html = await read('dist', 'critics', 'index.html');
  assert.match(html, /issues\/new\?template=challenge\.yml/);
});
