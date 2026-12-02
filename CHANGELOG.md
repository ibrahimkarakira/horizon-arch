# Changelog

All notable changes to this project are documented here. The format follows Keep a Changelog, and the project uses Semantic Versioning.

## Unreleased

- Link checks with lychee: `npm run check` fails on a broken internal link in the built site, `npm run check:links:external` reports dead source URLs (Markdown and `.yml` predictions) with retries and a cache, run by hand about weekly (`docs/link-policy.md`), and the site gets the favicon its pages already linked to (#24).
- Reference architecture: eval-gated model swap (`/architectures/eval-gated-swap/`), a five-step diagram with the output artefact of each step, a tool-neutral eval box and a "What this does not prove" section (#25).
- Essay 2 data, as a draft awaiting its prose: `src/content/docs/essays/002-observed-model-lifetimes.mdx` with the median, quartiles and per-vendor spread of days to deprecation notice, each extreme cited by CSV line, a preview/stable split and six limits; the chart `diagrams/model-lifetimes.svg` comes from `node scripts/model-halflife.mjs --svg`, and a test fails when the chart or a number drifts from the CSV. The three vendor deprecation pages were re-read on 2026-11-28; all 112 rows still match, and their access dates are updated (#27).
- 2100 scenarios: a method page (`/scenarios/2100/`) and the first three structural predictions, `predictions/P2100-001.yml` to `P2100-003.yml`. The schema adds `kind: structural` (required for 2100) with a required `proxy` note and an optional `conditional_on` list; the validator rejects unknown ids and cycles in `conditional_on` (#32).
- ADRs that price the swap: `templates/adr-swap-cost.md` (MADR sections plus a required `swap_cost` block), `schema/adr.schema.mjs`, and `scripts/validate-adrs.mjs`, which runs before every build and fails it with the file and field path of a broken ADR; the guide at `/adrs/` says how to estimate each field and what `unknown` means (#17).
- Critics guide and challenge form: `/critics/` says what counts as a valid challenge, the 48-hour first reply, the three outcomes (revision, rebuttal, withdrawal), how a revision credits the challenger and how it is logged, with a synthetic worked example; `.github/ISSUE_TEMPLATE/challenge.yml` requires a prediction id, the disputed assumption and an evidence URL; `CONTRIBUTING.md` points to both. No money is offered (#29).
- Reference architecture: model-neutral data and memory layer (`/architectures/neutral-data-layer/`), a diagram splitting portable artefacts (prompt templates, conversations, source documents, eval sets, tool schemas) from model-bound ones rebuilt on a swap (vectors, index, tuned prompts, eval baselines), and a re-embedding cost worksheet with `scripts/reembed-cost.mjs`, tested on two hand-checked examples; the page labels which worksheet inputs are invented (#30).
- Worked ADR 001 (`/adrs/001-model-behind-a-port/`): an invented support-ticket summariser puts its model behind a port, with every `swap_cost` field filled, the basis of each estimate stated, two rejected options with their swap cost compared, and a Mermaid diagram rendered from `diagrams/adr-001.mmd`; a test fails if a number in it is neither cited nor labelled invented (#18).
- Essay 1 outline, as a draft awaiting its prose: `src/content/docs/essays/001-design-for-the-swap.mdx` with the problem, Model Half-Life, the six layers, three consequences for architecture, what the repo will and will not do, and a "what would change my mind" section, seven footnoted sources and the hero diagram `diagrams/half-life-layers.svg`; a test fails when the stated reading time drifts from the word count or a number is neither computed from `data/model-lifetimes.csv` nor cited (#22).
- Design principles v0 (`/principles/`): seven pages, each with a statement, a cited rationale, a yes/no violation test and the framework layer it protects, plus a checklist table on the index; the index says what the Twelve-Factor App and 12-Factor Agents already cover (#19).

## [0.1.0] - 2026-11-27

First tagged release: the site builds and previews locally, the prediction format is checked, and the Model Half-Life framework page has its first dataset. No prediction is published yet. Roadmap tasks D01 to D10.

### Added

- Release v0.1.0: version 0.1.0, `CITATION.cff`, `docs/release-checklist.md`, release notes in `docs/releases/v0.1.0.md`, and a test that fails when the version in `package.json`, `package-lock.json`, `CITATION.cff` and this changelog disagree (#16).
- Starlight site skeleton with a work-in-progress home page, and `npm run check` running lint, build and tests locally (#1).
- Prediction format: zod schema with the checkpoint-window and resolution rules, generated JSON Schema for editors, and `templates/prediction.yml` (#3).
- Prediction validator: `npm run validate` reports schema errors with file and line, duplicate or misnamed ids and vague claim words, and runs in `npm run check` (#9).
- Scoreboard data: `npm run scoreboard` (also run by `prebuild`, after the validator) writes counts by horizon and status, the Brier score with its n, upcoming checkpoints and the prediction changelog to `src/data/` (#10).
- Scoreboard page: an inline SVG status bar per horizon with a text alternative, the Brier score with its n, upcoming checkpoints as a table, and an empty state while no prediction is published (#11).
- Diagram convention: rules for captions, alt text and the palette (`docs/diagram-convention.md`, also a site page), Mermaid blocks rendered in the browser in both themes via `astro-mermaid`, the first hand-authored diagram (`diagrams/layers.svg`, half-lives left blank) and a build that fails on any `<img>` without `alt` (#12).
- Source citations: footnotes as `[^n]: Title, URL, accessed YYYY-MM-DD`, a sourcing policy (`docs/sourcing-policy.md`), essay and page templates with a Sources checked block, and `check-sources` failing a published page with a footnote missing its URL or date, an undefined or unreferenced footnote, or `[UNCLEAR]`; drafts are exempt (#13).
- Model Half-Life framework page v0: the definition, the six layers with their change drivers and how to measure each, a Kaplan-Meier estimation method, a synthetic worked example and a "What this is not" section with nine sources; `diagrams/layers.svg` gains the change-driver and measurement columns, half-lives still blank (#14).
- Model lifetimes: `data/model-lifetimes.csv` with 112 model versions from the Anthropic, OpenAI and Google deprecation pages, with the dates those pages lack taken from each vendor's release notes or launch posts (source URL and access date for every source on every row), `scripts/model-halflife.mjs` printing n, the median days from release to deprecation notice and the excluded rows by reason, and a page with the method and limits: n = 76, median 302.5 days (#15).

[0.1.0]: https://github.com/ibrahimkarakira/horizon-arch/releases/tag/v0.1.0
