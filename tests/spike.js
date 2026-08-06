import http from 'k6/http';
import { check, sleep } from 'k6';

// Spike test: pico repentino e curto de usuários
export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '10s', target: 200 },
    { duration: '30s', target: 200 },
    { duration: '10s', target: 10 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'],
    http_req_failed: ['rate<0.1'],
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