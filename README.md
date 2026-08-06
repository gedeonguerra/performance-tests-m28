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
│   ├── stress.js                  # Carga crescente até o limite (até 150 VUs)
│   └── spike.js                   # Pico repentino de acessos (até 200 VUs)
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

### Encerrar o ambiente

```bash
docker compose down
```

## 📊 Cenários de teste

| Cenário  | Objetivo                                    | Carga máxima |
|----------|----------------------------------------------|--------------|
| Smoke    | Validação rápida de que tudo funciona         | 1 VU / 30s   |
| Load     | Comportamento sob uso normal esperado         | 20 VUs       |
| Stress   | Encontrar o ponto de ruptura do sistema       | 150 VUs      |
| Spike    | Resposta a um pico repentino e curto de acesso| 200 VUs      |

Todos os cenários testam as rotas `/usuarios` e `/produtos` da API ServeRest, com thresholds de tempo de resposta (p95) e taxa de falha configurados em cada script.

## 📈 Dashboard de métricas

As métricas de cada execução do k6 são enviadas automaticamente para o InfluxDB e visualizadas em tempo real no Grafana (`http://localhost:3001`, sem necessidade de login).

O dashboard **k6 Performance Tests** já vem provisionado automaticamente com 4 painéis:
- Requisições por segundo (RPS)
- Tempo de resposta (p95)
- VUs ativos
- Taxa de falhas (%)

![Dashboard Grafana](docs/grafana-dashboard.png)

## ⚙️ CI/CD

O workflow em `.github/workflows/ci.yml` roda automaticamente a cada `push`/`pull request` na branch `main`:
1. Sobe o serviço ServeRest
2. Aguarda o healthcheck ficar saudável
3. Executa o smoke test
4. Encerra o ambiente

Cenários de load/stress/spike não rodam no CI (custo/tempo de execução), sendo reservados para execução manual local.

## 📌 Sobre a API alvo

O [ServeRest](https://serverest.dev/) foi escolhido por rodar 100% local (sem dependência de internet ou rate-limit externo), possuir rotas completas de CRUD com autenticação JWT, e já contar com um endpoint `/status` nativo de observabilidade — sendo uma referência amplamente usada em projetos de QA no Brasil.