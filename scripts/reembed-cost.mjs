// Re-embedding cost worksheet: what it costs, in money and time, to embed a corpus again after a model swap.
// usage: node scripts/reembed-cost.mjs --items N --tokens-per-item N --price-per-million USD --tokens-per-minute N
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export function reembedCost({ items, tokensPerItem, pricePerMillion, tokensPerMinute }) {
  for (const [name, v] of Object.entries({ items, tokensPerItem, pricePerMillion, tokensPerMinute })) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new RangeError(`${name} must be a number >= 0, got ${v}`);
  }
  if (tokensPerMinute === 0) throw new RangeError('tokensPerMinute must be > 0');
  const tokens = items * tokensPerItem;
  // Rounded to whole cents so a hand check matches exactly.
  return { tokens, cost: Math.round((tokens / 1e6) * pricePerMillion * 100) / 100, minutes: tokens / tokensPerMinute };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const flags = ['items', 'tokens-per-item', 'price-per-million', 'tokens-per-minute'];
  const { values } = parseArgs({ options: Object.fromEntries(flags.map((f) => [f, { type: 'string' }])) });
  if (flags.some((f) => values[f] === undefined)) {
    console.error('usage: node scripts/reembed-cost.mjs --items N --tokens-per-item N --price-per-million USD --tokens-per-minute N');
    process.exit(1);
  }
  const r = reembedCost({ items: Number(values.items), tokensPerItem: Number(values['tokens-per-item']),
    pricePerMillion: Number(values['price-per-million']), tokensPerMinute: Number(values['tokens-per-minute']) });
  console.log(`tokens: ${r.tokens}\ncost: $${r.cost.toFixed(2)}\ntime: ${r.minutes.toFixed(1)} minutes (${(r.minutes / 60).toFixed(1)} hours)`);
}
