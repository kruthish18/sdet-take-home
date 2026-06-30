// Portfolio Dashboard — UI tests (Cypress driving the real browser).
//
// These exercise the dashboard at "/", using cy.intercept to observe, stub, and
// assert on the network calls the UI makes — the way we test components /
// integration in real life.

import { stubPortfoliosList } from "../support/stubPortfolios";

describe("Portfolio Dashboard", () => {
  beforeEach(() => {
    // Restore seed data before each test so the UI renders a known state.
    cy.request("POST", "/api/admin/reset");
  });

  it("renders the seeded portfolios on load", () => {
    cy.visit("/");
    cy.get('[data-cy="portfolio"]').should("have.length", 2);
    cy.contains('[data-cy="portfolio-name"]', "Growth Fund A");
  });

  it("shows a gaining position with the gain style, not the loss style", () => {
    // Growth Fund A's AAPL is up: current 150.25 vs cost 120.00 → a GAIN.
    // The UI styles P&L from the API's value; if the sign is wrong, a gain
    // shows red (loss). This asserts the user-visible behavior is correct.
    cy.visit("/");
    cy.get('[data-cy="portfolio"][data-id="1"]')
      .find('[data-cy="position-row"][data-symbol="AAPL"]')
      .find('[data-cy="position-pnl"]')
      .should("have.class", "pnl-gain")
      .and("not.have.class", "pnl-loss");
  });

  it("renders mocked portfolios from a stubbed API (component-style)", () => {
    stubPortfoliosList([
      {
        id: 99,
        name: "Mocked Fund",
        cashBalance: 1000,
        totalValue: 1000,
        totalPnl: 0,
        positions: [],
      },
    ]);

    cy.visit("/");
    cy.wait("@portfolios");
    cy.contains('[data-cy="portfolio-name"]', "Mocked Fund");
    cy.get('[data-cy="portfolio"]').should("have.length", 1);
  });

  it("creates a portfolio and confirms the saved status", () => {
    // Intercept before visiting so we can wait on the alias after submitting.
    // The POST has a ~600ms server delay, so we wait on the network call rather
    // than a fixed sleep — then assert inside the Cypress chain, not outside it.
    cy.intercept("POST", "/api/portfolios").as("create");
    cy.visit("/");

    cy.get('[data-cy="name-input"]').type("Tactical Fund C");
    cy.get('[data-cy="cash-input"]').clear().type("15000");
    cy.get('[data-cy="create-submit"]').click();

    cy.wait("@create");
    cy.get('[data-cy="status"]').should("have.text", "Saved");
  });
});
