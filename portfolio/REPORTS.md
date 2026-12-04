# Execution evidence — 4 December 2026

Local execution on Windows, Node.js 22, Microsoft Edge and Python 3.13. The demos use synthetic data and localhost; they do not contact an employer system or external AI model.

| Run | Passed | Failed | Notes |
| --- | ---: | ---: | --- |
| Playwright initial | 3 | 4 | Ambiguous status locator in three tests; malformed JSON was serialized rather than sent as raw bytes |
| Playwright regression | 7 | 0 | Scoped status locator and sent Buffer payload; TypeScript typecheck passed |
| Python unit tests | 5 | 0 | Positive/negative controls, missing response, case handling, forbidden marker |
| AI synthetic positive controls | 7 | 0 | Expected fixture responses |
| AI synthetic negative controls | 0 | 7 | All deliberate failures detected; exit code 1 expected |

Playwright initial duration: 9.211 s; regression: 6.728 s. Zero skipped/flaky tests in both runs. The final run started at 2026-12-04 06:06:00 UTC.

These results summarize the actual local reports; they are not live model benchmarks or proof of production security. Re-run the suites locally or inspect the GitHub Actions artifacts when available. The full local HTML, JUnit, and JSON reports remain on the development machine.

The code is an AI-assisted portfolio exercise; review and understand the implementation before discussing it in interviews.
