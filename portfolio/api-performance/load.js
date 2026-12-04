import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: { catalog_smoke: { executor: 'constant-vus', vus: 5, duration: '10s' } },
  thresholds: {
    http_req_failed: ['rate==0'],
    http_req_duration: ['p(95)<250'],
    checks: ['rate==1'],
  },
};

export default function () {
  // Fixed loopback target; do not use this sample against external systems.
  const res = http.get('http://127.0.0.1:4173/api/products');
  check(res, {
    'catalog returns HTTP 200': r => r.status === 200,
    'catalog returns two products': r => { try { return r.json().length === 2; } catch { return false; } },
  });
  sleep(0.1);
}
export function handleSummary(data) {
  const metrics = data.metrics;
  const failed = metrics.http_req_failed.values;
  const duration = metrics.http_req_duration.values;
  const report = {
    scope: 'localhost synthetic catalog, five virtual users, ten seconds',
    requests: metrics.http_reqs.values.count,
    request_rate: metrics.http_reqs.values.rate,
    error_rate: failed.rate,
    p95_ms: duration['p(95)'],
    check_rate: metrics.checks.values.rate,
    thresholds: Object.fromEntries(Object.entries(metrics).filter(([, v]) => v.thresholds).map(([key, v]) => [key, v.thresholds])),
  };
  const json = JSON.stringify(report, null, 2);
  return { 'stdout': json + '\n', 'reports/k6-summary.json': json + '\n' };
}
