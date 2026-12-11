# Writing predictions

`docs/prediction-format.md` says which fields a prediction file needs and what the validator checks. This page says how to fill them so that a stranger can resolve the claim years later without asking us.

The primary reference for resolution criteria is Metaculus's question-writing guidelines (https://www.metaculus.com/question-writing/, accessed 2026-12-11). Its rules this repository follows: tight resolution criteria that leave little room for discretion, defined terms, concrete resolution steps, authoritative and regularly published sources, edge cases handled in advance, and fall-back criteria for when a source stops publishing.

## The claim

- One measurable quantity, one threshold, one date: "at least 20 model IDs with a notice dated in 2030", not "vendors keep retiring models often".
- Name the source series in the claim or the criteria. Prefer a page that publishes the number directly over one that needs interpretation.
- No vague words (the validator warns on them). If a word needs a judgement call, replace it with a number.

## Resolution

- `resolution_criteria` is a procedure: which page, read when, which rows count, which do not, and the comparison that makes it true.
- Say what happens when the source is gone: a named fall-back source, or `ambiguous`, or `false` if the source vanishing is itself evidence against the claim.
- `resolution_source` holds the URL (or URLs) to read. It must load (HTTP 200) on the day the prediction is published; record the check in the PR.

## The probability

`probability_basis` shows the arithmetic, in this order:

1. **Reference class:** the set of past cases the forecast is compared with, and where its data comes from.
2. **Base rate:** how often the outcome happened in that class, with the numbers and their source. Say where you started and why.
3. **Adjustments:** each move away from the base rate, with its size in points and the reason.
4. The recommended probability.

Two data points or a three-year record is a weak reference class; say so instead of hiding it.

## Assumptions and checkpoints

- At least two assumptions, each with a `watch` that says where to look.
- If two predictions rest on the same assumption, the statement in both files names the other id ("Shared with P2030-005"), so a reader knows the two can fail together.
- The checkpoint is a near-term reading of the same series (within 2 years for 2030 claims) and says how far the probability moves if it is missed.
