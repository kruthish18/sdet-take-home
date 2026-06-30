# Submission Notes

**Candidate:** Kruthi Hegde
**Date:** 2026-06-29

## Time log

| Part | Time spent |
|---|---|
| Part 1 — Stabilize | ~35 min |
| Part 2a — Helper | ~20 min |
| Part 2b — Design write-up | ~15 min |
| **Total** | ~70 min |

## Part 2a — which helper did you build, and why?

Option A — the fixture/stub helper (`stubPortfoliosList`).

It made the most sense given what was already in the suite. The stub test was
already doing this inline; extracting it into a typed helper makes the pattern
reusable and removes the boilerplate from any test that wants to render a specific
UI state without hitting the real backend. It's also the simpler of the two
options to understand at a glance.

## How to run your submission

`npm test` works as-is — no changes to the setup steps.

## Notes for the reviewer

- The P&L bug was in the app, not the tests. I fixed it in `app/server.js` and
  noted it in FINDINGS.md. The tests were already asserting the right thing —
  they just needed the app to be correct.
- The `stubPortfoliosList` helper lives in `cypress/support/stubPortfolios.ts`
  and is imported directly in the spec. It's a plain typed function, not a
  custom command, which keeps it easy to follow and test independently.
- I didn't add a global `beforeEach` reset to `e2e.ts` — the current per-spec
  `beforeEach` works fine for one spec file. I noted in FINDINGS.md that it
  would be worth moving there if the suite grows.
