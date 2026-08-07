#!/bin/bash

echo "=========================================="
echo " Rodando todos os cenários de teste (k6)"
echo "=========================================="

echo ""
echo "--- SMOKE ---"
docker compose run k6 run //scripts/smoke.js

echo ""
echo "--- LOAD ---"
docker compose run k6 run //scripts/load.js

echo ""
echo "--- STRESS ---"
docker compose run k6 run //scripts/stress.js

echo ""
echo "--- SPIKE ---"
docker compose run k6 run //scripts/spike.js

echo ""
echo "=========================================="
echo " Todos os cenários finalizados"
echo "=========================================="