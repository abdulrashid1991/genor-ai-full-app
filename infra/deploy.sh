#!/usr/bin/env bash
# Deploy KovaiDelivery (simulator, backend and dashboard) to the demo server.
#
#   ./infra/deploy.sh [host]             copy the code, install, build and (re)start everything
#   ./infra/deploy.sh --init-db [host]   the same, and also create the tables and default rules
#                                        (only for a new, empty database)
#   ./infra/deploy.sh --setup-only [host]  only copy the project with setup.sh and start.sh and
#                                        run ./setup.sh there; start nothing, change nothing else
#
# All installing is done by the project's own setup.sh, run on the server.
#
# Run ./infra/server.sh init once before the first deploy.
# The host comes from the command line, or from infra/server.env (see server.env.example).
#
# On the server this sets up:
#   simulator   systemd service kovai-simulator, 127.0.0.1:8100 (not reachable from outside)
#   backend     systemd service kovai-backend,   127.0.0.1:4000, reached through nginx at /kovai/
#   dashboard   static files served by nginx on port 80 at /kovai/admindashboard/
# Only port 80 needs to be open to visitors.
set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
[ -f "$HERE/server.env" ] && . "$HERE/server.env"

INIT_DB=false
SETUP_ONLY=false
while [ $# -gt 0 ]; do
  case "$1" in
    --init-db) INIT_DB=true; shift ;;
    --setup-only) SETUP_ONLY=true; shift ;;
    *) break ;;
  esac
done
case "${1:-}" in -*) sed -n '2,19p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 0 ;; esac

HOST="${1:-${KOVAI_SERVER_HOST:-}}"
USER_NAME="${KOVAI_SERVER_USER:-ubuntu}"
KEY="${KOVAI_SERVER_KEY:-$HERE/genor-ai-demo.pem}"
APP_DIR="${KOVAI_SERVER_DIR:-kovai}"            # relative to the login user's home folder
PUBLIC_URL="${KOVAI_PUBLIC_URL:-}"              # empty: the dashboard calls the backend on its own address

SIM=kovai-delivery-hackathon
API=server-dev/bdp-kovai-application-service
WEB=client-dev/bdp-kovai-admindashboard

fail() { echo "Error: $*" >&2; exit 1; }

[ -n "$HOST" ] || fail "no server address. Pass it on the command line, or set KOVAI_SERVER_HOST in infra/server.env."
[ -f "$KEY" ] || fail "key file not found: $KEY"
command -v ssh >/dev/null 2>&1 || fail "ssh is not installed."
command -v tar >/dev/null 2>&1 || fail "tar is not installed."
case "$APP_DIR" in ''|/*|*..*|*[!A-Za-z0-9._/-]*) fail "KOVAI_SERVER_DIR must be a plain folder name inside the home folder, got '$APP_DIR'." ;; esac
case "$PUBLIC_URL" in ''|http://*|https://*) ;; *) fail "KOVAI_PUBLIC_URL must start with http:// or https://, got '$PUBLIC_URL'." ;; esac
case "$PUBLIC_URL" in *[!A-Za-z0-9.:/_-]*) fail "KOVAI_PUBLIC_URL has characters that are not allowed in it." ;; esac
PUBLIC_URL="${PUBLIC_URL%/}"

for needed in "$SIM/sim_api/app.py" "$API/package.json" "$API/package-lock.json" "$API/.env.dev" "$API/.npmrc" \
              "$WEB/package.json" "$WEB/package-lock.json" "$WEB/env/.env" setup.sh; do
  [ -e "$ROOT/$needed" ] || fail "missing $needed in $ROOT."
done

chmod 600 "$KEY" 2>/dev/null || true
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 -o ServerAliveInterval=30)
TARGET="$USER_NAME@$HOST"

echo "== 1/2 Copying the code to $TARGET:~/$APP_DIR"
# Installed packages, build output, logs and this infra folder (with the key) stay here.
tar -C "$ROOT" -czf - \
    --exclude=node_modules --exclude=.venv --exclude=dist --exclude=logs --exclude=__pycache__ \
    --exclude=.git --exclude='*.pem' --exclude='*.pyc' --exclude=a2a_log.jsonl \
    "$SIM" "$API" "$WEB" setup.sh start.sh \
  | "${SSH[@]}" "$TARGET" "mkdir -p '$APP_DIR' && cat > '$APP_DIR/.incoming.tgz'" \
  || fail "could not copy the code to the server."

if $SETUP_ONLY; then echo "== 2/2 Running setup.sh on the server"; else echo "== 2/2 Running setup.sh, then building and starting on the server"; fi
"${SSH[@]}" "$TARGET" "APP_DIR='$APP_DIR' INIT_DB=$INIT_DB SETUP_ONLY=$SETUP_ONLY PUBLIC_URL='$PUBLIC_URL' SIM='$SIM' API='$API' WEB='$WEB' bash -s" <<'REMOTE'
set -uo pipefail
fail() { echo; echo "DEPLOY STOPPED: $*" >&2; exit 1; }
step() { echo; echo "-- $*"; }

APP="$HOME/$APP_DIR"
WEB_ROOT=/var/www/kovai
cd "$APP" || fail "cannot open $APP"

command -v node >/dev/null 2>&1 || fail "Node.js is not installed on the server. Run ./infra/server.sh init first."
if [ "$SETUP_ONLY" != true ]; then
  sudo -n true 2>/dev/null || fail "this user cannot run sudo without a password, which the services and nginx need."
fi
. /etc/os-release 2>/dev/null || fail "cannot tell which Linux this is."

if [ "$SETUP_ONLY" != true ]; then
  step "Stopping the running services, if any"
  sudo systemctl stop kovai-backend kovai-simulator 2>/dev/null || true
fi

step "Replacing the code"
# Old source is removed so deleted files do not linger; installed packages are kept to save time.
for part in "$SIM" "$API" "$WEB"; do
  [ -d "$part" ] && find "$part" -mindepth 1 -maxdepth 1 ! -name node_modules ! -name .venv -exec rm -rf {} +
done
tar -xzf .incoming.tgz || fail "could not unpack the code."
rm -f .incoming.tgz
chmod +x setup.sh start.sh
chmod 600 "$API/.env.dev" "$API/.npmrc"

# If the list of packages changed since the last deploy, install them again.
for part in "$API" "$WEB"; do
  stamp="$part/node_modules/.deployed-lock"
  now="$(sha256sum "$part/package-lock.json" | cut -d' ' -f1)"
  if [ -d "$part/node_modules" ] && [ "$(cat "$stamp" 2>/dev/null)" != "$now" ]; then
    echo "packages changed in $part: they will be installed again"
    rm -rf "$part/node_modules"
  fi
done

step "Running setup.sh (Python environment, packages, backend build, database check)"
SETUP_ARGS=(); [ "$INIT_DB" = true ] && SETUP_ARGS=(--init-db)
./setup.sh "${SETUP_ARGS[@]}" 2>&1 | tee .setup.log
[ "${PIPESTATUS[0]}" -eq 0 ] || fail "setup.sh did not finish. Its last lines above say what to fix."
grep -q "database could not be reached" .setup.log \
  && fail "the server cannot reach the database. Allow this server's address in the database's firewall or security group, then deploy again."
for part in "$API" "$WEB"; do
  sha256sum "$part/package-lock.json" | cut -d' ' -f1 > "$part/node_modules/.deployed-lock"
done
[ -f "$API/dist/Server.js" ] || fail "the backend was not built."
if [ "$SETUP_ONLY" = true ]; then
  echo; echo "setup.sh finished in $APP. Nothing was started."
  exit 0
fi
VENV_PY="$APP/$SIM/.venv/bin/python"
[ -x "$VENV_PY" ] || fail "the simulator's Python environment was not created."

step "Building the dashboard"
(
  cd "$WEB" || exit 1
  rm -rf dist
  VITE_USE_MOCK=false \
  VITE_APPLICATION_SERVICE_URL="$PUBLIC_URL/kovai/graphql" \
  VITE_SIMULATION_URL="$PUBLIC_URL/kovai/1.0.0/simulation" \
  node node_modules/vite/bin/vite.js build
) || fail "the dashboard did not build. On a server with 1 GB of memory or less, the build can run out of memory."
[ -f "$WEB/dist/index.html" ] || fail "the dashboard build produced no index.html."
sudo mkdir -p "$WEB_ROOT"
sudo rm -rf "$WEB_ROOT/admindashboard"
sudo cp -r "$WEB/dist" "$WEB_ROOT/admindashboard"
sudo chmod -R a+rX "$WEB_ROOT"

step "Services (systemd)"
NODE_BIN="$(command -v node)"
sudo tee /etc/systemd/system/kovai-simulator.service >/dev/null <<UNIT
[Unit]
Description=KovaiDelivery simulator (Python)
After=network-online.target
Wants=network-online.target

[Service]
User=$USER
WorkingDirectory=$APP/$SIM
Environment=PYTHONIOENCODING=utf-8
ExecStart=$VENV_PY -m uvicorn sim_api.app:app --host 127.0.0.1 --port 8100
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
sudo tee /etc/systemd/system/kovai-backend.service >/dev/null <<UNIT
[Unit]
Description=KovaiDelivery backend (Node.js)
After=network-online.target kovai-simulator.service
Wants=network-online.target kovai-simulator.service

[Service]
User=$USER
WorkingDirectory=$APP/$API
Environment=ENV=dev
Environment=PORT=4000
Environment=SIM_API_URL=http://127.0.0.1:8100
ExecStart=$NODE_BIN dist/Server.js
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable kovai-simulator kovai-backend >/dev/null 2>&1
sudo systemctl restart kovai-simulator kovai-backend || fail "the services did not start."

step "Web server (nginx)"
if ! command -v nginx >/dev/null 2>&1; then
  case "$ID" in
    ubuntu|debian) sudo DEBIAN_FRONTEND=noninteractive apt-get install -y nginx || fail "apt could not install nginx." ;;
    *) PKG=dnf; command -v dnf >/dev/null 2>&1 || PKG=yum
       sudo $PKG install -y nginx || fail "$PKG could not install nginx." ;;
  esac
fi
# This server is for KovaiDelivery only, so the distribution's placeholder site is switched off.
[ -e /etc/nginx/sites-enabled/default ] && sudo rm -f /etc/nginx/sites-enabled/default
sudo tee /etc/nginx/conf.d/kovai.conf >/dev/null <<'NGINX'
server {
    listen 80 default_server;
    server_name _;
    client_max_body_size 20m;

    location = / { return 302 /kovai/admindashboard/; }

    # The dashboard: static files, with every unknown path answered by the app itself.
    location /kovai/admindashboard/ {
        root /var/www;
        try_files $uri $uri/ /kovai/admindashboard/index.html;
    }

    # Everything else under /kovai/ is the backend.
    location /kovai/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
    }
}
NGINX
sudo nginx -t || fail "the nginx configuration was not accepted. The message above says why."
sudo systemctl enable nginx >/dev/null 2>&1
sudo systemctl restart nginx || fail "nginx did not start."

step "Checking that each part answers"
wait_for() {  # wait_for <name> <url> <seconds> <service whose log to show on failure>
  for _ in $(seq "$3"); do
    curl -fsS -o /dev/null -m 5 "$2" 2>/dev/null && { echo "ok: $1"; return 0; }
    sleep 1
  done
  echo "NOT ANSWERING: $1 ($2)"
  [ -n "${4:-}" ] && sudo journalctl -u "$4" -n 25 --no-pager
  return 1
}
FAILED=0
wait_for "simulator" http://127.0.0.1:8100/health 60 kovai-simulator || FAILED=1
wait_for "backend" http://127.0.0.1:4000/kovai/ping 90 kovai-backend || FAILED=1
wait_for "dashboard through nginx" http://127.0.0.1/kovai/admindashboard/ 20 nginx || FAILED=1
wait_for "backend through nginx" http://127.0.0.1/kovai/ping 20 nginx || FAILED=1
[ "$FAILED" -eq 0 ] || fail "a part is not answering. Its last log lines are above."
REMOTE
STATUS=$?
[ "$STATUS" -eq 0 ] || exit "$STATUS"
if $SETUP_ONLY; then
  echo
  echo "The project is set up in ~/$APP_DIR on the server. To start it there by hand:"
  echo "  ./infra/server.sh connect $HOST     then:  cd $APP_DIR && ./start.sh"
  echo "start.sh listens on the server's own localhost only and stops when that shell closes."
  exit 0
fi

cat <<DONE

Deployed. Open:  ${PUBLIC_URL:-http://$HOST}/kovai/admindashboard/

If the page does not load from your browser, port 80 is closed in the server's firewall or security group.
Logs on the server:   sudo journalctl -u kovai-backend -f     (or kovai-simulator, nginx)
Restart a part:       sudo systemctl restart kovai-backend
DONE
