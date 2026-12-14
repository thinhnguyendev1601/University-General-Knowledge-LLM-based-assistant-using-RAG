#!/usr/bin/env bash
# Runs ON the Ubuntu laptop. GitHub Actions calls it over SSH:
#   IMAGE_TAG=<commit sha> ~/uka/deploy.sh
set -euo pipefail
cd "$(dirname "$0")"
export IMAGE_TAG="${IMAGE_TAG:-latest}"
dc() { docker compose -f docker-compose.prod.yml "$@"; }

echo "==> Deploying image tag $IMAGE_TAG"
dc pull api web

echo "==> Starting database, cache, mail and LLM"
dc up -d postgres redis mailpit ollama
until dc exec -T ollama ollama list >/dev/null 2>&1; do sleep 2; done
dc exec -T ollama ollama pull llama3.2          # fast if already downloaded

echo "==> Migrating the database"
dc run --rm api alembic upgrade head

echo "==> Starting the new API and web app"
dc up -d --remove-orphans

echo "==> Waiting for /api/health/ready (first deploy downloads bge-m3, ~2 GB)"
for i in $(seq 1 90); do
  if curl -fsS http://localhost:8080/api/health/ready >/dev/null 2>&1; then
    echo "==> Ready: tag $IMAGE_TAG is live at http://localhost:8080"
    docker image prune -f >/dev/null
    exit 0
  fi
  sleep 10
done

echo "!! Not ready after 15 minutes. Last API log lines:"
dc logs --tail 60 api
exit 1
