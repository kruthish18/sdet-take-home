# Part 1 — Findings

## Issue 1 — P&L sign is inverted in the app

- **Symptom:** The "shows a gaining position with the gain style" test failed consistently. AAPL is a gaining position (current price 150.25 > cost 120.00), but the UI was showing it with the `pnl-loss` class instead of `pnl-gain`.
- **Root cause:** `positionPnl()` in `app/server.js` had the operands swapped: `(costBasis - currentPrice) * quantity`. That makes every gain look like a loss and vice versa.
- **Fix location:** App — `app/server.js` line 49. Changed to `(currentPrice - costBasis) * quantity`.
- **How I verified:** Re-ran the full suite. The P&L test now passes. Also spot-checked the math manually: AAPL (150.25 - 120.00) * 100 = +3025, which is a gain.

---

## Issue 2 — `cy.intercept` registered after `cy.visit`

- **Symptom:** The "renders mocked portfolios from a stubbed API" test failed consistently. The UI showed the real seeded portfolios ("Growth Fund A", "Income Fund B") instead of the mocked one ("Mocked Fund").
- **Root cause:** `cy.intercept` was called after `cy.visit`. The browser fires `GET /api/portfolios` during page load, before the stub was registered, so the real API response was used instead.
- **Fix location:** Test — `cypress/e2e/dashboard.cy.ts`. Moved `cy.intercept` before `cy.visit`, and added `cy.wait("@portfolios")` after visiting to wait for the stub to be consumed before asserting.
- **How I verified:** Re-ran the suite. The test now passes and the UI renders only "Mocked Fund".

---

## Issue 3 — Synchronous assertion on an async value

- **Symptom:** The "creates a portfolio and confirms the saved status" test always failed with `expected undefined to equal 'Saved'`.
- **Root cause:** The test captured the status text inside a `.then()` callback (which runs asynchronously in the Cypress command queue), then asserted on it with a plain `expect()` outside the chain (which runs synchronously, before the callback fires). So `statusText` was always `undefined` at the point of assertion.
- **Fix location:** Test — `cypress/e2e/dashboard.cy.ts`. Replaced the variable capture pattern with `cy.intercept("POST", "/api/portfolios").as("create")`, then `cy.wait("@create")` to wait for the 600ms server delay, then `.should("have.text", "Saved")` inside the Cypress chain.
- **How I verified:** Re-ran the suite. The test now passes and correctly waits for the POST to resolve before checking the status text.

---

## Anything else I noticed

The `cypress/support/e2e.ts` file has a comment pointing out that the reset call is "deliberately missing" from it. The `beforeEach` in the spec already handles this, so it works fine for the current single spec. If the suite grows to multiple spec files, it would make sense to move the reset into `e2e.ts` as a global `beforeEach` so new specs get isolation for free without having to remember to add it themselves.
