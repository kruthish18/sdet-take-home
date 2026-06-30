// Reusable stub helper for the GET /api/portfolios endpoint.
//
// Wraps cy.intercept so component-style tests can render arbitrary portfolio
// states without touching the real backend. Always call this before cy.visit()
// so the stub is in place when the page fires its initial request.

export interface PortfolioPosition {
  symbol: string;
  quantity: number;
  costBasis: number;
  currentPrice: number;
  marketValue: number;
  pnl: number;
}

export interface PortfolioStub {
  id: number;
  name: string;
  cashBalance: number;
  totalValue: number;
  totalPnl: number;
  positions: PortfolioPosition[];
}

/**
 * Stubs GET /api/portfolios with the given portfolios and aliases the intercept.
 * Use cy.wait(`@${alias}`) after cy.visit() to ensure the page has consumed the stub
 * before making assertions.
 */
export function stubPortfoliosList(
  portfolios: PortfolioStub[],
  alias = "portfolios"
): void {
  cy.intercept("GET", "/api/portfolios", {
    statusCode: 200,
    body: portfolios,
  }).as(alias);
}
