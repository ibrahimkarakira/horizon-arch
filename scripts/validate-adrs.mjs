// Validates ADR frontmatter: `node scripts/validate-adrs.mjs [dir]` (default src/content/docs/adrs/).
// Every .md or .mdx page except index must pass schema/adr.schema.mjs. Prints `<file>: error: <field path>: <reason>`
// per finding and exits 1 on any. Runs before every build (package.json prebuild), so a bad ADR fails the build.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { adrSchema } from '../schema/adr.schema.mjs';

// Same options as Astro's frontmatter parser (@astrojs/internal-helpers), so dates become Date objects here too.
export const readFrontmatter = (source) => {
  const block = source.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---/);
  return block ? parse(block[1], { customTags: ['timestamp'], schema: 'core' }) : undefined;
};

export async function validateAdrs(dir) {
  const files = (await readdir(dir)).filter((f) => /\.mdx?$/.test(f) && !/^index\.mdx?$/.test(f));
  const findings = [];
  for (const name of files.sort()) {
    const file = join(dir, name);
    let data;
    try {
      data = readFrontmatter(await readFile(file, 'utf8'));
    } catch (error) {
      findings.push(`${file}: error: yaml: ${error.message.split('\n')[0]}`);
      continue;
    }
    if (!data) {
      findings.push(`${file}: error: (frontmatter): no --- frontmatter block at the top of the file`);
      continue;
    }
    const result = adrSchema.safeParse(data);
    for (const issue of result.success ? [] : result.error.issues) {
      const keys = issue.code === 'unrecognized_keys' ? issue.keys : [undefined];
      for (const key of keys) {
        const path = [...issue.path, ...(key ? [key] : [])].join('.') || '(frontmatter)';
        findings.push(`${file}: error: ${path}: ${issue.message}`);
      }
    }
  }
  return { files: files.length, findings };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { files, findings } = await validateAdrs(process.argv[2] ?? join('src', 'content', 'docs', 'adrs'));
  for (const line of findings) console.log(line);
  console.log(findings.length ? `${findings.length} error(s) in ${files} ADR(s)` : `${files} ADR(s) valid`);
  process.exit(findings.length ? 1 : 0);
}
