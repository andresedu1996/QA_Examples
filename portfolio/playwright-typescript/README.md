# Playwright & TypeScript | Web and API quality demo

Independent, AI-assisted portfolio exercise for a synthetic storefront, running entirely on localhost. It demonstrates browser testing, Page Object Model, explicit assertions, positive/negative paths, REST API checks and reproducible reports. No real accounts, payments or employer code are used.

## Coverage

- Valid and invalid authentication
- Cart arithmetic and checkout validation
- Product API contract
- Unauthorized admin access and malformed JSON

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
npx playwright install chromium
npm run typecheck
npm test
npm run test:report
```

If Microsoft Edge is already installed, Windows PowerShell can set `$env:PLAYWRIGHT_CHANNEL = "msedge"` before testing.

HTML reports are written to playwright-report/; JUnit XML and JSON results to test-results/. Screenshots and traces are retained only for failed tests. The local server is started automatically. All test data is fictional; the hard-coded demo login is not a real credential. This intentionally simplified app is not a production authentication implementation.

Check actual run results rather than assuming the suite passes. The project is a portfolio exercise, not claimed as paid professional experience.

## Execution evidence

See [execution summary](../REPORTS.md) for the initial failure and successful regression run.
