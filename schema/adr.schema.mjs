// The ADR frontmatter: MADR's status and date, plus the dependency the decision takes on and what it
// would cost to swap it. Field guide: src/content/docs/adrs/index.mdx. Template: templates/adr-swap-cost.md.
// Frontmatter is parsed the way Astro parses it (YAML core schema with timestamps), so `date` is a Date.
import { z } from 'zod';

const text = z.string().trim().min(1);
// A day estimate, or "unknown" when there is no basis for one yet.
const days = z.union([z.number().nonnegative(), z.literal('unknown')]);

export const swapCostSchema = z.strictObject({
  effort_person_days: days,
  data_migration: text,
  behaviour_risk: z.enum(['low', 'medium', 'high']),
  eval_assets_reusable: z.enum(['yes', 'partial', 'no', 'unknown']),
  lock_in_surface: z.array(text).min(1),
  reversible_within_days: days,
});

const adrFields = {
  status: z.enum(['proposed', 'rejected', 'accepted', 'deprecated', 'superseded']),
  date: z.date(),
  dependency: z.strictObject({ kind: text, name: text, vendor_class: text }),
  swap_cost: swapCostSchema,
  half_life_estimate: text,
};

// Every ADR page (src/content/docs/adrs/ except index), checked by scripts/validate-adrs.mjs before each build.
// Not strict at the top level: Starlight's own frontmatter (description, sidebar, ...) sits alongside.
export const adrSchema = z.object({ title: text, ...adrFields });

// For docsSchema({ extend }) in src/content.config.ts: Starlight cannot tell an ADR page from any other
// page, so the fields are optional there and typed when present; the validator makes them required.
export const adrFrontmatterExtension = z.object(adrFields).partial();
