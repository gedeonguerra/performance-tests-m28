import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = 'http://localhost:3000/api';

export function setup() {
  const res = http.post(`${BASE_URL}/login`, JSON.stringify({
    username: 'admin',
    password: 'admin',
  }), { headers: { 'Content-Type': 'application/json' } });

  const token = res.json('accessToken');
  return { token };
}

export default function (data) {
  const res = http.get(`${BASE_URL}/customers`, {
    headers: { Authorization: `Bearer ${data.token}` },
  });

  check(res, {
    'status é 200': (r) => r.status === 200,
    'tempo de resposta < 2s': (r) => r.timings.duration < 2000,
    'body não está vazio': (r) => r.body.length > 0,
  });

  sleep(1);
}