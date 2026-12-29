#!/usr/bin/env bash
set -euo pipefail

# Unified VPS deployment script — Deploy the Same Way to Every Environment (CD Ch.10)
# Expects:
#   DEPLOY_DIR (default: /opt/ticketflow)
#   TARGET_ENV ("staging" or "production")
#   RELEASE_TAG
#   DEPLOYED_BY
#   LOG_LEVEL, MAX_TICKETS_PER_ORDER, FEATURE_BANNER_TEXT
#   GHCR_USER & GHCR_TOKEN (optional for public GHCR packages, required if private)

DEPLOY_DIR="${DEPLOY_DIR:-/opt/ticketflow}"
MANIFEST_FILE="${DEPLOY_DIR}/release-manifest.json"
LOG_DIR="${DEPLOY_DIR}/logs"
CONFIG_DIR="${DEPLOY_DIR}/runtime-config"

if [[ ! -f "${MANIFEST_FILE}" ]]; then
  echo "ERROR: release-manifest.json not found at ${MANIFEST_FILE}" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "ERROR: jq is required on the VPS (sudo apt-get install -y jq)" >&2
  exit 1
fi

API_IMAGE_REF="$(jq -r '.apiImageDigest' "${MANIFEST_FILE}")"
WEB_IMAGE_REF="$(jq -r '.webImageDigest' "${MANIFEST_FILE}")"
APP_VERSION="$(jq -r '.version' "${MANIFEST_FILE}")"
APP_COMMIT_SHA="$(jq -r '.commitSha' "${MANIFEST_FILE}")"

if [[ -z "${API_IMAGE_REF}" || "${API_IMAGE_REF}" == "null" || -z "${WEB_IMAGE_REF}" || "${WEB_IMAGE_REF}" == "null" ]]; then
  echo "ERROR: Invalid image digests in ${MANIFEST_FILE}" >&2
  exit 1
fi

mkdir -p "${LOG_DIR}" "${CONFIG_DIR}"

# Copy environment-specific Angular runtime config (Build Once, Promote Everywhere)
ENV_CONFIG_SOURCE="${DEPLOY_DIR}/config/${TARGET_ENV}.config.json"
if [[ ! -f "${ENV_CONFIG_SOURCE}" ]]; then
  echo "ERROR: Missing runtime config ${ENV_CONFIG_SOURCE}" >&2
  exit 1
fi
cp "${ENV_CONFIG_SOURCE}" "${CONFIG_DIR}/config.json"

# Optional GHCR login (needed if images are private)
if [[ -n "${GHCR_TOKEN:-}" && -n "${GHCR_USER:-}" ]]; then
  echo "${GHCR_TOKEN}" | docker login ghcr.io -u "${GHCR_USER}" --password-stdin >/dev/null
fi

ASPNET_ENV="Staging"
if [[ "${TARGET_ENV}" == "production" ]]; then
  ASPNET_ENV="Production"
fi

cat > "${DEPLOY_DIR}/.env" <<EOF
API_IMAGE_REF=${API_IMAGE_REF}
WEB_IMAGE_REF=${WEB_IMAGE_REF}
APP_VERSION=${APP_VERSION}
APP_COMMIT_SHA=${APP_COMMIT_SHA}
ASPNETCORE_ENVIRONMENT=${ASPNET_ENV}
LOG_LEVEL=${LOG_LEVEL:-Information}
MAX_TICKETS_PER_ORDER=${MAX_TICKETS_PER_ORDER:-5}
FEATURE_BANNER_TEXT=${FEATURE_BANNER_TEXT:-Standard Release}
EOF

cd "${DEPLOY_DIR}"
docker compose -f docker-compose.deploy.yml pull
docker compose -f docker-compose.deploy.yml up -d --remove-orphans

TIMESTAMP="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"
echo "${TIMESTAMP} | env=${TARGET_ENV} | release=${RELEASE_TAG:-$APP_VERSION} | sha=${APP_COMMIT_SHA} | api=${API_IMAGE_REF} | web=${WEB_IMAGE_REF} | actor=${DEPLOYED_BY:-unknown}" >> "${LOG_DIR}/deployments.log"

echo "Deployment complete for env=${TARGET_ENV}, version=${APP_VERSION}"
