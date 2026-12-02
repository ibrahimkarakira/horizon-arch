---
# ADR template with swap cost. Copy to src/content/docs/adrs/<NNN>-<slug>.md and replace every <...> placeholder.
# Field rules: schema/adr.schema.mjs. How to estimate each field: /adrs/ (src/content/docs/adrs/index.mdx).
title: "ADR-<NNN>: <TITLE>"
status: <STATUS>                 # proposed | rejected | accepted | deprecated | superseded
date: <DATE>                     # YYYY-MM-DD, unquoted, when the decision was last updated
dependency:                      # the one external thing this decision makes you depend on
  kind: <DEPENDENCY_KIND>        # e.g. model, embedding model, tool schema, vector store, provider API
  name: <DEPENDENCY_NAME>
  vendor_class: <VENDOR_CLASS>   # e.g. hosted-api, self-hosted-open-weights, in-house
swap_cost:                       # every field required; an estimate made today, with its basis in the body
  effort_person_days: <EFFORT_PERSON_DAYS>        # number or unknown: to replace the dependency and re-validate
  data_migration: <DATA_MIGRATION>                # what data must be rebuilt or converted, and its cost; "none" if none
  behaviour_risk: <BEHAVIOUR_RISK>                # low | medium | high: how far downstream behaviour may shift
  eval_assets_reusable: <EVAL_ASSETS_REUSABLE>    # yes | partial | no | unknown: do tests and evals carry over unchanged
  lock_in_surface: [<LOCK_IN_1>, <LOCK_IN_2>]     # the dependency-specific things the system relies on
  reversible_within_days: <REVERSIBLE_WITHIN_DAYS>  # number or unknown: how long to go back if the swap fails
half_life_estimate: <HALF_LIFE_ESTIMATE>          # e.g. "12 months", with a footnoted source, or unknown
---

## Context and Problem Statement

<THE PROBLEM, IN TWO OR THREE SENTENCES, ENDING WITH THE QUESTION THIS ADR ANSWERS.>

## Decision Drivers

- <DRIVER 1>
- <DRIVER 2>

## Considered Options

- <OPTION 1>
- <OPTION 2>

## Decision Outcome

Chosen option: "<OPTION 1>", because <JUSTIFICATION>.

### Consequences

- Good, because <POSITIVE CONSEQUENCE>
- Bad, because <NEGATIVE CONSEQUENCE>

### Confirmation

<HOW COMPLIANCE WITH THIS DECISION IS CHECKED: A TEST, A REVIEW STEP, A SWAP DRILL.>

## Swap cost basis

<FOR EACH swap_cost FIELD, ONE LINE ON HOW THE NUMBER OR VALUE WAS REACHED. A PRICE OR LIMIT IS FOOTNOTED OR LABELLED "INVENTED FOR ILLUSTRATION".>[^1]

## Pros and Cons of the Options

### <OPTION 1>

- Good, because <ARGUMENT>
- Bad, because <ARGUMENT>
- Swap cost compared: <HOW THIS OPTION'S swap_cost WOULD DIFFER>

### <OPTION 2>

- Good, because <ARGUMENT>
- Bad, because <ARGUMENT>
- Swap cost compared: <HOW THIS OPTION'S swap_cost WOULD DIFFER>

## More Information

<WHEN TO REVISIT THIS DECISION, E.G. AT THE DEPENDENCY'S NEXT DEPRECATION NOTICE.>

[^1]: <PRIMARY SOURCE TITLE>, https://example.org/<PATH>, accessed 2026-01-01
