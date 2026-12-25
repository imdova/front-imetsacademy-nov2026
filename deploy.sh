#!/usr/bin/env bash
#
# deploy.sh — build & (re)start the IMETS Academy web app on the VPS.
#
# Run this ON THE SERVER, from the repo root:
#   ./deploy.sh              # pull, install, build, (re)start via PM2
#   ./deploy.sh --no-pull    # skip git pull (deploy the local checkout as-is)
#
# Prerequisites (one-time, see DEPLOY.md):
#   - Node 20+, pnpm, pm2, nginx installed
#   - `.env.production` created from deploy/env.production.example
#     (set DATA_SOURCE=api and NEXT_PUBLIC_API_BASE_URL to use the live backend)
#   - the backend already deployed & reachable
#
# NOTE: NEXT_PUBLIC_* values are inlined at build time, so this script always
#       rebuilds after pulling — rerun it whenever you change .env.production.
#
set -euo pipefail

cd "$(dirname "$0")"

BRANCH="${BRANCH:-main}"
APP_NAME="imets-web"
DO_PULL=1

for arg in "$@"; do
  case "$arg" in
    --no-pull) DO_PULL=0 ;;
    -h|--help)
      grep '^#' "$(basename "$0")" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 1 ;;
  esac
done

log() { printf '\n\033[1;36m==> %s\033[0m\n' "$1"; }

# ── Preflight ────────────────────────────────────────────────
if [ ! -f .env.production ]; then
  echo "WARNING: .env.production is missing — the app will build with defaults" >&2
  echo "         (mock data). To use the live backend:" >&2
  echo "         cp deploy/env.production.example .env.production && nano .env.production" >&2
fi
for bin in node pnpm pm2; do
  command -v "$bin" >/dev/null 2>&1 || { echo "ERROR: '$bin' not found. See DEPLOY.md step 1." >&2; exit 1; }
done

# ── Update code ──────────────────────────────────────────────
if [ "$DO_PULL" -eq 1 ] && [ -d .git ]; then
  log "Pulling latest from origin/$BRANCH"
  git fetch origin "$BRANCH"
  git checkout "$BRANCH"
  git reset --hard "origin/$BRANCH"
fi

# ── Install & build ──────────────────────────────────────────
log "Installing dependencies"
pnpm install --frozen-lockfile || pnpm install

log "Building (NEXT_PUBLIC_* inlined from .env.production)"
pnpm build

# ── Start / reload under PM2 ─────────────────────────────────
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  log "Reloading $APP_NAME"
  pm2 reload "$APP_NAME" --update-env
else
  log "Starting $APP_NAME"
  pm2 start ecosystem.config.js
fi
pm2 save

# ── Health check ─────────────────────────────────────────────
log "Health check on http://127.0.0.1:3000"
sleep 3
if curl -fsS -I "http://127.0.0.1:3000" >/dev/null; then
  echo "OK — web app is responding."
else
  echo "WARNING: health check failed. Inspect logs: pm2 logs $APP_NAME" >&2
  exit 1
fi

log "Done. Web app deployed."
