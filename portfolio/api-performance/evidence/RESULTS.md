# Verified local execution — 4 December 2026

Windows, local synthetic storefront, Newman 6.2.1 and k6 2.4.0.

| Check | Result |
| --- | --- |
| Newman HTTP requests | 7 executed, 0 failed |
| Newman assertions | 14 passed, 0 failed |
| Newman duration | 646 ms |
| k6 workload | 5 virtual users, 10 seconds |
| k6 requests | 490 |
| k6 request rate | 48.88 requests/s |
| k6 HTTP error rate | 0% |
| k6 p95 response time | 1.29 ms |
| k6 checks | 100% passed |
| k6 thresholds | All 3 passed |

[Actual k6 summary](k6-summary.json). Newman JSON and JUnit reports are retained locally. These results reflect the small loopback workload, not production throughput or a guarantee of system capacity. Newman reported deprecated transitive dependencies during installation; the demonstration is not a production dependency recommendation.
