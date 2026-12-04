# API regression & performance smoke test

AI-assisted personal portfolio exercise using the synthetic storefront in ../playwright-typescript. No external services, real accounts or real payments are used.

## API testing (Postman / Newman)

Import collection.json into Postman or execute it through Newman. Seven requests cover health, product schema, valid/invalid login, access denial, malformed JSON and unknown routes, with two assertions per request.

## Performance (k6)

The local catalog endpoint is exercised with five virtual users for ten seconds. Gates: zero HTTP failures, 100% checks passing and p95 response time below 250 ms. This is a small local smoke test, not a capacity estimate or a production benchmark.

## Reproduce

Start the synthetic storefront in a separate terminal:

```sh
node ../playwright-typescript/app.cjs
```

Then in this directory:

```sh
npm install
mkdir -p reports
npm test
k6 run load.js
```

On Windows, create the reports directory with New-Item -ItemType Directory -Force reports. The k6 target is hard-coded to loopback. Stop the demo server when finished.

Newman produces JSON and JUnit reports; k6 produces a machine-readable summary. Review actual execution evidence before claiming results.

## Execution evidence

[Verified local results](evidence/RESULTS.md) · [k6 summary](evidence/k6-summary.json)
