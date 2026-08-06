import http from 'k6/http';
import { check, sleep } from 'k6';

// Smoke test: valida que o sistema funciona sob carga mínima
export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const resUsuarios = http.get(`${BASE_URL}/usuarios`);
  check(resUsuarios, {
    'GET /usuarios - status 200': (r) => r.status === 200,
    'GET /usuarios - corpo não vazio': (r) => r.body.length > 0,
  });

  const resProdutos = http.get(`${BASE_URL}/produtos`);
  check(resProdutos, {
    'GET /produtos - status 200': (r) => r.status === 200,
    'GET /produtos - corpo não vazio': (r) => r.body.length > 0,
  });

  sleep(1);
}