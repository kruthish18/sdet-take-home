# Part 2b — CI & Alerting Design

## 1. Running this suite in GitHub Actions on every PR

Triggers on `pull_request` targeting `main`. The project already uses
`start-server-and-test`, which handles starting the API, waiting for it to
respond, and running Cypress — so the CI step is just `npm test`, no custom
orchestration needed.

A few things worth calling out:

- Pin Node to `22.x` to match the README requirement and keep the environment
  consistent.
- Cache `~/.cache/Cypress` so the binary doesn't re-download (~200 MB) on every
  run. This alone saves ~60 seconds per run.
- Upload screenshots as an artifact on failure. Cypress captures them
  automatically and they're the first thing you reach for when debugging.

```yaml
name: E2E Tests

on:
  pull_request:
    branches: [main]

jobs:
  e2e:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"

      - name: Restore Cypress binary cache
        uses: actions/cache@v4
        with:
          path: ~/.cache/Cypress
          key: cypress-${{ runner.os }}-${{ hashFiles('package-lock.json') }}

      - run: npm ci

      - name: Run E2E suite
        run: npm test

      - name: Upload screenshots on failure
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: cypress-screenshots
          path: cypress/screenshots
          if-no-files-found: ignore
```

Cypress exits non-zero on any test failure, `npm test` propagates it, and GitHub
Actions marks the job failed. The PR merge check blocks automatically.

---

## 2. Failure summary to Slack (or structured JSON for alerting)

**What goes in the message:** PR number and title, which test(s) failed, the
first error message, and a direct link to the Actions run. That's enough to know
what broke and where to look without clicking through. Leave out stack traces and
passing test names — those belong in the log artifact.

**When to send it:** Only on actual failure, and only after all retries are
exhausted. If a test failed once but passed on retry, that's a flakiness note,
not a failure alert. On PR failures, notify the author. On `main`, notify the
whole team — a broken main is everyone's problem.

**Keeping it from getting noisy:** If the same test keeps failing across multiple
commits on the same PR, reply in the original thread rather than posting a new
alert each time. That way it's obvious at a glance whether the fix attempt worked.
Also worth checking: if 80%+ of tests fail at once, it's almost always an infra
problem (server didn't start, env issue) rather than real test failures — route
that to whoever owns the environment, not the test author.

**How to wire it up:** Run Cypress with `--reporter json` to get a structured
output file, then parse that in a follow-up step and post to Slack via
`slackapi/slack-github-action`. The JSON report has everything you need —
test names, error messages, pass/fail counts — without screen-scraping logs.
