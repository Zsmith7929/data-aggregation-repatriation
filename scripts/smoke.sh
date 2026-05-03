#!/usr/bin/env bash
# Smoke test the Concord PD API. Run against local dev or deployed App Runner.
# Usage: ./scripts/smoke.sh [BASE_URL]
#   default BASE_URL = http://localhost:8000

set -euo pipefail
BASE="${1:-http://localhost:8000}"

echo "=== Smoke test: $BASE ==="

# Health (no auth required)
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/health")
echo "$code  /api/health"

# Login as captain to get a token
TOKEN=$(curl -s -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"capt.diaz","password":"demo"}' | python3 -c "import sys,json; print(json.load(sys.stdin).get('token',''))")

if [ -z "$TOKEN" ]; then
  echo "FAIL: could not get JWT for capt.diaz"
  exit 1
fi
echo "auth ok (token len: ${#TOKEN})"

# Test all endpoints
declare -a endpoints=(
  "/api/version"
  "/api/auth/me"
  "/api/dashboard/kpis"
  "/api/analytics/officer-activity"
  "/api/search?q=Hollander"
  "/api/person/101/360"
  "/api/vehicle/201/360"
  "/api/officer/1/360"
  "/api/flock/scans?limit=5"
  "/api/activity/recent?limit=10"
  "/api/graph/person/101"
)

fail=0
for path in "${endpoints[@]}"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $TOKEN" "$BASE$path")
  echo "$code  $path"
  if [ "$code" != "200" ]; then fail=1; fi
done

if [ $fail -ne 0 ]; then
  echo "=== FAILED ==="
  exit 1
fi
echo "=== ALL GREEN ==="
