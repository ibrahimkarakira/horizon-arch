import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { adrFrontmatterExtension } from '../schema/adr.schema.mjs';

export const collections = {
  // ADR fields are typed on any page that sets them; scripts/validate-adrs.mjs requires them on adrs/ pages.
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema({ extend: adrFrontmatterExtension }) }),
};
