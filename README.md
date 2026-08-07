# ServeRest Performance Testing — k6 + Docker + Grafana

Projeto de testes de performance/carga utilizando [k6](https://k6.io/) contra a API [ServeRest](https://serverest.dev/), com ambiente 100% containerizado (Docker) e monitoramento de métricas via Grafana + InfluxDB.

## 🎯 Objetivo

Validar o comportamento da API ServeRest sob diferentes condições de carga (smoke, load, stress e spike), com métricas visualizadas em tempo real em um dashboard Grafana, e execução automatizada via CI/CD (GitHub Actions).

## 🛠️ Stack

- **k6** — ferramenta de testes de carga
- **ServeRest** — API alvo dos testes (CRUD completo: usuários, produtos, login com JWT)
- **Docker Compose** — orquestração do ambiente
- **InfluxDB** — armazenamento de métricas dos testes
- **Grafana** — dashboard de visualização das métricas
- **GitHub Actions** — CI/CD (smoke test automático a cada push/PR)

## 📁 Estrutura do projeto

```
performance-tests-m28/
├── .github/workflows/
│   └── ci.yml                     # Pipeline de CI (smoke test automático)
├── docs/
│   └── grafana-dashboard.png      # Evidência do dashboard funcionando
├── grafana/provisioning/
│   ├── dashboards/
│   │   ├── dashboard.yml          # Provisionamento automático dos dashboards
│   │   └── k6-dashboard.json      # Dashboard pronto (RPS, p95, VUs, falhas)
│   └── datasources/
│       └── influxdb.yml           # Conexão automática Grafana → InfluxDB
├── tests/
│   ├── smoke.js                   # Teste rápido de validação (1 VU, 30s)
│   ├── load.js                    # Carga normal esperada (até 20 VUs)
│   ├── stress.js                  # Carga crescente até o limite (até 10.000 VUs)
│   └── spike.js                   # Pico repentino de acessos (até 200 VUs)
├── run-all-tests.sh                # Roda todos os cenários em sequência
└── docker-compose.yml             # Orquestração de todo o ambiente
```

## 🚀 Como rodar

### Pré-requisitos
- Docker e Docker Desktop instalados e em execução

### Subir o ambiente completo

```bash
docker compose up
```

Isso sobe: ServeRest (porta `3000`), InfluxDB (porta `8086`), Grafana (porta `3001`) e executa o smoke test por padrão.

### Rodar um cenário específico

```bash
docker compose run k6 run //scripts/smoke.js
docker compose run k6 run //scripts/load.js
docker compose run k6 run //scripts/stress.js
docker compose run k6 run //scripts/spike.js
```

> **Nota (Windows / Git Bash):** use `//scripts/...` (barra dupla) para evitar que o Git Bash converta o caminho para um path do Windows.

### Rodar todos os cenários em sequência

```bash
chmod +x run-all-tests.sh
./run-all-tests.sh
```

### Encerrar o ambiente

```bash
docker compose down
```

## 📊 Cenários de teste

| Cenário  | Objetivo                                    | Carga máxima |
|----------|----------------------------------------------|--------------|
| Smoke    | Validação rápida de que tudo funciona         | 1 VU / 30s   |
| Load     | Comportamento sob uso normal esperado         | 20 VUs       |
| Stress   | Encontrar o ponto de ruptura do sistema       | até 10.000 VUs |
| Spike    | Resposta a um pico repentino e curto de acesso| 200 VUs      |

Todos os cenários testam as rotas `/usuarios` e `/produtos` da API ServeRest, com thresholds de tempo de resposta (p95) e taxa de falha configurados em cada script.

## 📈 Dashboard de métricas

As métricas de cada execução do k6 são enviadas automaticamente para o InfluxDB e visualizadas em tempo real no Grafana (`http://localhost:3001`, sem necessidade de login).

O dashboard **k6 Performance Tests** já vem provisionado automaticamente com 4 painéis:
- Requisições por segundo (RPS)
- Tempo de resposta (p95)
- VUs ativos
- Taxa de falhas (%)

*Print abaixo: execução do smoke test (uso leve, 1 VU) — sistema estável, sem falhas.*

![Dashboard Grafana - execução do smoke test](docs/grafana-dashboard.png)

## 🔎 Ponto de ruptura encontrado (teste de stress)

O cenário de stress foi configurado em degraus progressivos (250 → 500 → 1.000 → 2.000 → 4.000 → 6.000 → 8.000 → 10.000 VUs) especificamente para identificar até onde o ServeRest aguenta carga antes de degradar.

**Resultado da execução:**
- O sistema se manteve **estável e com 0% de falhas até a faixa de milhares de VUs** (validado nos testes de load/stress anteriores).
- O ponto de ruptura foi identificado próximo aos **8.000–10.000 VUs simultâneos**, onde:
  - Taxa de falhas subiu para **25,52%** (26.852 de 105.191 requisições)
  - Tempo de resposta (p95) saltou de poucos milissegundos para **~2s**, com picos isolados de até **~60s**
  - **3.912 iterações foram interrompidas**, sinal de que o sistema não conseguiu processar tudo a tempo
- O threshold de `http_req_failed` (limite de 5%) foi ultrapassado, confirmando o colapso.

*Prints abaixo: saída do terminal ao final do teste de stress, e o mesmo momento visualizado no dashboard (pico de VUs seguido de queda nas requisições e disparo na taxa de falhas).*

![Resultado do teste de stress no terminal](docs/stress-test-terminal.png)
![Dashboard Grafana - pico de carga e degradação durante o stress test](docs/grafana-stress-dashboard.png)

## ⚙️ CI/CD

O workflow em `.github/workflows/ci.yml` roda automaticamente a cada `push`/`pull request` na branch `main`:
1. Sobe o serviço ServeRest
2. Aguarda o healthcheck ficar saudável
3. Executa o smoke test
4. Encerra o ambiente

Cenários de load/stress/spike não rodam no CI (custo/tempo de execução), sendo reservados para execução manual local.

## 📌 Sobre a API alvo

O [ServeRest](https://serverest.dev/) foi escolhido por rodar 100% local (sem dependência de internet ou rate-limit externo), possuir rotas completas de CRUD com autenticação JWT, e já contar com um endpoint `/status` nativo de observabilidade — sendo uma referência amplamente usada em projetos de QA no Brasil.