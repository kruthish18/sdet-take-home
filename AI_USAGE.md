# AI Usage

**Did you use AI tools on this exercise?** Yes

- **Which tools?** Claude

- **Where did they help most?** Reading through the codebase quickly and
  spotting the planted bug in `server.js` early. Also drafting the GitHub
  Actions YAML in DESIGN.md and the initial shape of the `stubPortfoliosList`
  helper.

- **What did you accept vs. reject or rewrite?** I accepted the structure of
  the helper and the YAML sketch. I pushed back on comment style a couple of
  times — the first drafts were too mechanical ("FIX:", "PLANTED BUG (#1):"),
  and I asked for something that reads more like a developer actually wrote it.
  The DESIGN.md went through a similar round of editing to make it less formal.

- **Anything you verified by hand?** Ran the full test suite after each fix to
  confirm the change actually worked, not just that the code looked right. Also
  manually checked the P&L math for AAPL before accepting the server.js fix:
  (150.25 - 120.00) * 100 = +3025, which is a gain, so the corrected formula
  gives the right sign.
