#!/usr/bin/env bash
# Apply every migration in supabase/migrations to a throwaway Postgres and run
# the Row Level Security tests in supabase/tests. Requires Docker.
#
#   npm run test:rls
#
# Nothing here touches a real Supabase project.
set -euo pipefail

cd "$(dirname "$0")/.."
IMAGE="${PG_IMAGE:-postgres:16-alpine}"
NAME="linda-afya-rls-$$"

cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker run -d --name "$NAME" -e POSTGRES_PASSWORD=postgres "$IMAGE" >/dev/null

for _ in $(seq 1 60); do
  docker exec "$NAME" pg_isready -U postgres -q 2>/dev/null && break
  sleep 0.5
done
# pg_isready can pass during the image's init restart; confirm a real query.
for _ in $(seq 1 60); do
  docker exec "$NAME" psql -U postgres -tAc 'select 1' >/dev/null 2>&1 && break
  sleep 0.5
done

run() { docker exec -i -e PGOPTIONS="${PGOPTIONS:-}" "$NAME" psql -U postgres -d postgres -v ON_ERROR_STOP=1 -q "$@"; }

echo "→ Supabase stub"
run < supabase/tests/00_supabase_stub.sql

for f in supabase/migrations/*.sql; do
  echo "→ $(basename "$f")"
  PGOPTIONS='-c client_min_messages=warning' run < "$f"
done

echo "→ RLS tests"
# Keep only assertion results, errors and the summary (psql echoes each
# SELECT's empty result otherwise).
run -o /dev/null < supabase/tests/rls.test.sql 2>&1 |
  sed -e 's/^psql:<stdin>:[0-9]*: //' -e 's/^NOTICE:  /  /' |
  grep -Ev '^\s*$'
