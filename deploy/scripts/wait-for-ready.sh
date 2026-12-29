#!/usr/bin/env bash
set -euo pipefail

# Hardened bounded readiness polling (fixes the infinite loop in GHA Listing 9.9)
TARGET_URL="${1:?Usage: wait-for-ready.sh <BASE_URL>}"
MAX_ATTEMPTS="${MAX_ATTEMPTS:-30}"
SLEEP_SECONDS="${SLEEP_SECONDS:-2}"
HEALTH_URL="${TARGET_URL%/}/health/ready"

echo "Polling readiness endpoint: ${HEALTH_URL} (max ${MAX_ATTEMPTS} attempts, ${SLEEP_SECONDS}s interval)"

for ((attempt=1; attempt<=MAX_ATTEMPTS; attempt++)); do
  RESPONSE="$(curl -fsS --max-time 5 "${HEALTH_URL}" 2>/dev/null || true)"
  STATUS="$(echo "${RESPONSE}" | jq -r '.status // empty' 2>/dev/null || true)"

  if [[ "${STATUS}" == "Healthy" ]]; then
    echo "Attempt ${attempt}/${MAX_ATTEMPTS}: Ready! Status=${STATUS}"
    exit 0
  fi

  echo "Attempt ${attempt}/${MAX_ATTEMPTS}: Not ready yet (response='${RESPONSE:-no response}'). Retrying in ${SLEEP_SECONDS}s..."
  sleep "${SLEEP_SECONDS}"
done

echo "ERROR: Application at ${HEALTH_URL} did not become Healthy within $((MAX_ATTEMPTS * SLEEP_SECONDS))s." >&2
exit 1
