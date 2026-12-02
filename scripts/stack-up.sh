#!/usr/bin/env bash
# Bring up the local platform stack, wait for healthchecks, then migrate.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "→ docker compose up -d --wait"
docker compose up -d --wait

echo "→ stack:migrate (platform Postgres schemas)"
pnpm run stack:migrate

echo "✓ local stack is up; migrations applied"
