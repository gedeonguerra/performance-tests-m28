import http from 'k6/http';
import { check, sleep } from 'k6';

// Stress test: carga crescente para encontrar o ponto de ruptura
export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '30s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '30s', target: 150 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'],
    http_req_failed: ['rate<0.05'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const resUsuarios = http.get(`${BASE_URL}/usuarios`);
  check(resUsuarios, {
    'GET /usuarios - status 200': (r) => r.status === 200,
  });

  const resProdutos = http.get(`${BASE_URL}/produtos`);
  check(resProdutos, {
    'GET /produtos - status 200': (r) => r.status === 200,
  });

  sleep(1);
}