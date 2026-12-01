#!/usr/bin/env bash
set -euo pipefail

# Enable pgvector on every local database created in 01-databases.sql.
# Project BYO databases are external — enable `vector` there the same way (Neon supports it).

for db in thatlad thatlad_console thatlad_app_auth; do
  psql -v ON_ERROR_STOP=1 --username "${POSTGRES_USER}" --dbname "${db}" <<-EOSQL
    CREATE EXTENSION IF NOT EXISTS vector;
EOSQL
done
