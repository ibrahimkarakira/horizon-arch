---
title: "ADR-001: Put the model behind a gateway port"
description: A worked ADR for an invented support-ticket summariser, with every swap_cost field filled and the basis of each estimate stated.
sidebar:
  label: "001: Model behind a port"
  order: 1
status: accepted
date: 2026-12-03
dependency:
  kind: model
  name: hosted general-purpose chat model (any vendor)
  vendor_class: hosted-api
swap_cost:
  effort_person_days: 6
  data_migration: none; tickets, prompts and summaries are stored as plain text, no embeddings or vendor-side files
  behaviour_risk: medium
  eval_assets_reusable: partial
  lock_in_surface: [structured-output format, context window size, vendor rate limits]
  reversible_within_days: 2
half_life_estimate: unknown
---

The system in this ADR is invented, and so is every number in it: it is a worked example of [the template](/adrs/), not a record of a real decision.

## Context and Problem Statement

An invented support team runs a ticket service. Agents want a three-sentence summary at the top of each long ticket (the length is invented for illustration). The summary comes from a hosted chat model, and the team expects to change that model at least once in the system's life, because hosted models are retired and replaced. How should the ticket service call the model so that changing it is cheap?

## Decision Drivers

- A model swap should touch one module, not every caller.
- The team owns an evaluation set of past tickets with summaries an agent approved, and wants it to run against any candidate model.
- The ticket service must keep working, with no summary, when the model is down.

## Considered Options

- A port interface in the ticket service, with one adapter per model provider
- Call the vendor's SDK directly wherever a summary is needed
- Fine-tune a model on the ticket history and call it directly

## Decision Outcome

Chosen option: "A port interface in the ticket service, with one adapter per model provider", because it is the only option where a swap is a new adapter plus a run of the evaluation set, and it costs one extra module today.

```mermaid
flowchart LR
  tickets["Ticket service"] --> port["SummariserPort: summarise(ticket) -> summary"]
  evals["Evaluation set (owned)"] --> port
  port --> hosted["Adapter: hosted chat model API"]
  port -.-> local["Adapter: self-hosted open-weights model (swap target)"]
```

The ticket service and the evaluation set both call one port, `SummariserPort`, and never a vendor SDK. Today one adapter sits behind it, for the hosted model; the dashed line is the swap target, a self-hosted open-weights adapter that does not exist yet. A swap adds that adapter and runs the same evaluation set through the same port. Source: `diagrams/adr-001.mmd`.

### Consequences

- Good, because the vendor SDK is imported in one adapter and nowhere else, so a swap has a known edge.
- Good, because the evaluation set calls the port, so the same cases score the old and the new model.
- Bad, because the port can only expose what every adapter can do; a feature one vendor alone offers stays out of the port or needs a fallback in the other adapters.
- Bad, because the team writes and maintains the adapter instead of calling the SDK where it is needed.

### Confirmation

A dependency check in the test suite fails if any module outside `adapters/` imports a model vendor's SDK. A swap drill each quarter runs the evaluation set against a second adapter and records the score next to the current one.

## Swap cost basis

- `effort_person_days: 6` (invented for illustration): two days to write a second adapter, two days to rerun the evaluation set and fix prompt differences, two days for review and a staged rollout.
- `data_migration: none`: nothing stored depends on the model. Summaries are plain text and are regenerated on demand.
- `behaviour_risk: medium`: summaries are free text that agents read, but an evaluation set the team owns scores them, so a shift is measured before users see it (the rule on [the template page](/adrs/)).
- `eval_assets_reusable: partial`: the evaluation cases carry over unchanged; the cases that check the structured-output format assume this vendor's schema and need rewriting.
- `lock_in_surface`: the structured-output format the adapter parses, the context window that decides how much of a long ticket fits, and the vendor's rate limits that set the batch size.
- `reversible_within_days: 2` (invented for illustration): the old adapter stays in the code behind a configuration switch for one release, so going back is a config change plus a day of checks.
- `half_life_estimate: unknown`: no measured lifetime exists for this invented model. A real ADR would cite the vendor's published deprecation policy or a measured half-life from [the framework](/framework/layers/).

## Pros and Cons of the Options

### A port interface with one adapter per provider (chosen)

- Good, because a swap is local to one adapter and the evaluation set runs unchanged through the port.
- Bad, because it adds one module and one indirection that a single-vendor system does not strictly need.
- Swap cost compared: the values above; six person-days and two days to reverse (both invented for illustration).

### Call the vendor's SDK directly

- Good, because it is the least code today, and vendor-specific features are available everywhere at once.
- Bad, because every caller learns the vendor's request and response shapes, so a swap edits every call site.
- Swap cost compared: `effort_person_days` grows with the number of call sites instead of staying at one adapter; with an invented four call sites, about twelve person-days (invented for illustration). `eval_assets_reusable` drops to `no` if the evaluation harness calls the SDK too, and `lock_in_surface` adds the SDK's own types. Reversing means reverting every call site, so `reversible_within_days` rises to about five (invented for illustration).

### Fine-tune a model on the ticket history

- Good, because a model tuned on the team's own tickets may write summaries closer to what agents approve.
- Bad, because the tuning set, the tuning runs and the tuned weights are new assets tied to one base model.
- Swap cost compared: `data_migration` stops being `none`: the tuning set must be rebuilt in the next base model's format and the tuning rerun. `behaviour_risk` rises to `high`, because a new base model tuned on the same data can still shift in ways the evaluation set was not built to catch. Neither day estimate has a basis before a first tuning run, so both are `unknown`.

## More Information

Revisit this decision when the hosted model's vendor announces a retirement date, or when a swap drill shows the second adapter scoring within the evaluation set's noise of the first. The section layout follows MADR.[^madr]

## Sources checked

[^madr]: MADR, Markdown Architectural Decision Records, https://adr.github.io/madr/, accessed 2026-12-03
