#!/usr/bin/env bash
# Starts the built API against a migrated database and checks that the
# public routes reach the tables. Used by CI; runs locally after `npm run db:up`.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-3000}"
BASE="http://127.0.0.1:$PORT"

node dist/index.js > /tmp/lottilog-smoke.log 2>&1 &
API_PID=$!
trap 'kill $API_PID 2>/dev/null || true' EXIT

for _ in $(seq 1 30); do
  curl -s -o /dev/null "$BASE/" && break
  sleep 1
done

check() {
  local name="$1" expected="$2" path="$3" body="$4"
  local status
  # A connection error must report the API log too, not stop the script silently
  status=$(curl -s -o /tmp/lottilog-smoke.body -w "%{http_code}" \
    -H "Content-Type: application/json" -d "$body" "$BASE$path" || true)
  if [ "$status" != "$expected" ]; then
    echo "FAIL $name: expected $expected, got $status"
    cat /tmp/lottilog-smoke.body 2>/dev/null; echo
    cat /tmp/lottilog-smoke.log
    exit 1
  fi
  echo "ok   $name ($status)"
}

# Each route queries a different table: users, then trackings joined with products
check "login with unknown user" 401 /login '{"name":"nobody","password":"x"}'
check "tracking lookup" 200 /rastreio '{"code":"LL-NONE-0000-0000"}'
check "invalid body" 400 /login '{}'
