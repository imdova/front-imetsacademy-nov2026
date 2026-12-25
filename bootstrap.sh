#!/usr/bin/env bash
#
# bootstrap.sh — ONE-TIME server setup for the IMETS Academy web app.
#
# Installs system prerequisites, wires up the Nginx reverse proxy for
# test.imetsacademy.com, and (unless --no-ssl) obtains a Let's Encrypt cert.
# It does NOT build or start the app — run ./deploy.sh for that.
#
# Run this ON THE SERVER, from the repo root, as root or with sudo:
#   sudo ./bootstrap.sh
#   sudo ./bootstrap.sh --no-ssl                 # skip certbot (e.g. DNS not ready)
#   sudo ./bootstrap.sh --email you@example.com  # non-interactive certbot
#   sudo DOMAIN=test.example.com ./bootstrap.sh  # override the domain
#
# Deploy the BACKEND first, so the API is reachable when the web app builds.
# Safe to re-run: every step checks before acting.
#
set -euo pipefail

cd "$(dirname "$0")"

DOMAIN="${DOMAIN:-test.imetsacademy.com}"
NGINX_CONF="deploy/nginx-web.conf"
DO_SSL=1
CERTBOT_EMAIL="${CERTBOT_EMAIL:-}"

for ((i = 1; i <= $#; i++)); do
  arg="${!i}"
  case "$arg" in
    --no-ssl) DO_SSL=0 ;;
    --email)  j=$((i + 1)); CERTBOT_EMAIL="${!j:-}"; i=$j ;;
    --domain) j=$((i + 1)); DOMAIN="${!j:-$DOMAIN}"; i=$j ;;
    -h|--help) grep '^#' "$(basename "$0")" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 1 ;;
  esac
done

# Use sudo only when not already root.
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"

log() { printf '\n\033[1;36m==> %s\033[0m\n' "$1"; }

# ── 1. System packages ───────────────────────────────────────
log "Installing base packages (curl, git, nginx)"
$SUDO apt-get update -y
$SUDO apt-get install -y curl git nginx ca-certificates

if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  log "Installing Node.js 20 (nodesource)"
  curl -fsSL https://deb.nodesource.com/setup_20.x | $SUDO -E bash -
  $SUDO apt-get install -y nodejs
else
  echo "Node $(node -v) already present — skipping."
fi

command -v pnpm >/dev/null 2>&1 || { log "Installing pnpm"; $SUDO npm i -g pnpm; }
command -v pm2  >/dev/null 2>&1 || { log "Installing pm2";  $SUDO npm i -g pm2; }

# ── 2. Nginx site ────────────────────────────────────────────
if [ ! -f "$NGINX_CONF" ]; then
  echo "ERROR: $NGINX_CONF not found (run from the repo root)." >&2; exit 1
fi
log "Installing Nginx site for $DOMAIN"
TMP_CONF="$(mktemp)"
sed "s/test\.imetsacademy\.com/$DOMAIN/g" "$NGINX_CONF" > "$TMP_CONF"
$SUDO cp "$TMP_CONF" "/etc/nginx/sites-available/$DOMAIN"
rm -f "$TMP_CONF"
$SUDO ln -sf "/etc/nginx/sites-available/$DOMAIN" "/etc/nginx/sites-enabled/$DOMAIN"
$SUDO nginx -t
$SUDO systemctl reload nginx

# ── 3. HTTPS (Let's Encrypt) ─────────────────────────────────
if [ "$DO_SSL" -eq 1 ]; then
  log "Installing certbot + obtaining certificate for $DOMAIN"
  $SUDO apt-get install -y certbot python3-certbot-nginx
  if [ -n "$CERTBOT_EMAIL" ]; then
    $SUDO certbot --nginx -d "$DOMAIN" --agree-tos -m "$CERTBOT_EMAIL" --no-eff-email --redirect -n \
      || echo "WARNING: certbot failed (is DNS for $DOMAIN pointed at this server?). Re-run later." >&2
  else
    $SUDO certbot --nginx -d "$DOMAIN" --redirect \
      || echo "WARNING: certbot failed (is DNS for $DOMAIN pointed at this server?). Re-run later." >&2
  fi
else
  echo "Skipping SSL (--no-ssl). Run 'sudo certbot --nginx -d $DOMAIN' once DNS is ready."
fi

# ── Next steps ───────────────────────────────────────────────
log "Server prerequisites ready."
cat <<EON

Next steps (one-time):
  1. Create the environment file (set DATA_SOURCE=api to use the live backend):
        cp deploy/env.production.example .env.production && nano .env.production
  2. Build and start the web app:
        ./deploy.sh
  3. Make PM2 survive reboots (run the command it prints):
        pm2 startup

Verify afterwards: https://$DOMAIN
EON
