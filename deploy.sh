#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

PROJECT_NAME="gamegabyte-course-0926"

echo "--- Building site ---"
npm run build

if ! npx wrangler pages project list 2>/dev/null | grep -q "${PROJECT_NAME}"; then
  echo "--- Creating Cloudflare Pages project (${PROJECT_NAME}) ---"
  npx wrangler pages project create "${PROJECT_NAME}" --production-branch=main
fi

echo "--- Deploying dist/ to Cloudflare Pages (${PROJECT_NAME}) ---"
npx wrangler pages deploy dist --project-name="${PROJECT_NAME}" --branch=main
