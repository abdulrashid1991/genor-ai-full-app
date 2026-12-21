#!/usr/bin/env bash
# KovaiDelivery: one-time setup. Run from the folder you unzipped:  ./setup.sh
#   ./setup.sh             install what the three parts need and check the configuration
#   ./setup.sh --check     only check what this machine needs; install nothing
#   ./setup.sh --init-db   also create the tables and the default rules (only for a new, empty database)
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SIM_DIR="$ROOT/kovai-delivery-hackathon"
API_DIR="$ROOT/server-dev/bdp-kovai-application-service"
WEB_DIR="$ROOT/client-dev/bdp-kovai-admindashboard"
INIT_DB=false
[ "${1:-}" = "--init-db" ] && INIT_DB=true

step() { printf '\n== %s\n' "$1"; }
ok()   { printf '   ok: %s\n' "$1"; }
note() { printf '   note: %s\n' "$1"; }
fail() { printf '\nSETUP STOPPED: %s\n' "$1" >&2; exit 1; }

# ---------- 1. pre-check: everything this needs, before anything is installed ----------
step "1/5 Checking what this machine needs"
case "$(uname -s 2>/dev/null)" in
  MINGW*|MSYS*|CYGWIN*) OS=windows ;;
  Darwin*) OS=mac ;;
  *) OS=linux ;;
esac
# How to install one item on this system: hint <windows> <mac> <linux>
hint() { case "$OS" in windows) echo "$1" ;; mac) echo "$2" ;; *) echo "$3" ;; esac; }

MISSING=()
have() { printf '   ok       %s\n' "$1"; }
miss() { printf '   MISSING  %s\n' "$1"; MISSING+=("$1|$2"); }

# Node.js 20 or newer, with npm
if command -v node >/dev/null 2>&1; then
  if [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -ge 20 ]; then
    have "Node.js $(node -v)"
  else
    miss "Node.js 20 or newer (found $(node -v))" "$(hint 'winget install OpenJS.NodeJS.LTS' 'brew install node' 'see https://nodejs.org/en/download for your distribution'), or download from https://nodejs.org"
  fi
else
  miss "Node.js 20 or newer" "$(hint 'winget install OpenJS.NodeJS.LTS' 'brew install node' 'see https://nodejs.org/en/download for your distribution'), or download from https://nodejs.org"
fi
if command -v npm >/dev/null 2>&1; then
  have "npm $(npm -v 2>/dev/null)"
else
  miss "npm" "it comes with Node.js; reinstall Node.js from https://nodejs.org"
fi

# Python 3.10 or newer, able to build a virtual environment
PYTHON=""
for candidate in python3 python "py -3"; do
  if $candidate -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' >/dev/null 2>&1; then
    PYTHON="$candidate"
    break
  fi
done
if [ -n "$PYTHON" ]; then
  have "$($PYTHON --version 2>&1)"
  if $PYTHON -c 'import venv, ensurepip' >/dev/null 2>&1; then
    have "Python venv and pip modules"
  else
    miss "Python venv and pip modules" "$(hint 'reinstall Python from https://www.python.org/downloads with the pip option ticked' 'brew reinstall python' 'sudo apt install python3-venv python3-pip   (or your distribution'"'"'s equivalent)')"
  fi
else
  miss "Python 3.10 or newer" "$(hint \
    'Run this command:   winget install -e --id Python.Python.3.12\n     Or download the installer from https://www.python.org/downloads and tick the "Add python.exe to PATH" box.\n     Then close this terminal, open a new one and run ./setup.sh again.' \
    'Run this command:   brew install python@3.12\n     Or download the installer from https://www.python.org/downloads' \
    'Run this command:   sudo apt install -y python3 python3-venv python3-pip\n     On Fedora or RHEL:  sudo dnf install -y python3 python3-pip')"
fi

# curl: the start script uses it to wait for the three parts
if command -v curl >/dev/null 2>&1; then
  have "curl"
else
  miss "curl" "$(hint 'it comes with Git for Windows: https://git-scm.com/download/win' 'brew install curl' 'sudo apt install curl')"
fi

# The three parts of the project
for entry in "simulator|$SIM_DIR|sim_api/requirements.txt" "backend|$API_DIR|package.json" "dashboard|$WEB_DIR|package.json"; do
  IFS='|' read -r label dir file <<<"$entry"
  if [ -f "$dir/$file" ]; then
    have "$label folder"
  else
    miss "$label folder (${dir#"$ROOT"/})" "unzip the package again; run ./setup.sh from the unzipped folder with its three sub-folders in place"
  fi
done

# The backend's packages: the @bd-framework ones are private, so installing them needs the key in the backend's .npmrc
if [ -d "$API_DIR/node_modules/@bd-framework/bdf-server" ]; then
  have "backend packages"
elif [ -f "$API_DIR/.npmrc" ] && grep -q '_authToken=..*' "$API_DIR/.npmrc"; then
  have "key for the private backend packages (.npmrc); they will be installed"
elif [ -d "$API_DIR" ]; then
  miss "key for the private backend packages (server-dev/bdp-kovai-application-service/.npmrc)" "the file is missing from the unzipped folder (it is a hidden file); unzip again, or ask the sender for it"
fi

# The public package registries, needed only for what is still to install
NEED_NET=false
[ -d "$WEB_DIR/node_modules" ] || NEED_NET=true
[ -d "$API_DIR/node_modules" ] || NEED_NET=true
[ -d "$SIM_DIR/.venv" ] || NEED_NET=true
if $NEED_NET && command -v curl >/dev/null 2>&1; then
  if curl -sI -o /dev/null -m 15 https://registry.npmjs.org/ && curl -sI -o /dev/null -m 15 https://pypi.org/simple/pip/; then
    have "internet access to npm and PyPI"
  else
    miss "internet access to registry.npmjs.org and pypi.org" "connect to the internet, or set your proxy (HTTPS_PROXY), then run ./setup.sh again"
  fi
fi

if [ "${#MISSING[@]}" -gt 0 ]; then
  printf '\nSETUP STOPPED: %d item(s) are missing. Nothing was installed or changed.\n\nInstall these, open a new terminal, and run ./setup.sh again:\n' "${#MISSING[@]}" >&2
  n=1
  for item in "${MISSING[@]}"; do
    printf '\n  %d. %s\n     %b\n' "$n" "${item%%|*}" "${item#*|}" >&2
    n=$((n + 1))
  done
  printf '\n' >&2
  exit 1
fi
ok "nothing is missing"
[ "${1:-}" = "--check" ] && { printf '\nCheck only: nothing was installed.\n'; exit 0; }

# ---------- 2. simulator (Python) ----------
step "2/5 Simulator (Python)"
venv_python() {
  if [ -x "$SIM_DIR/.venv/Scripts/python.exe" ]; then echo "$SIM_DIR/.venv/Scripts/python.exe"
  elif [ -x "$SIM_DIR/.venv/bin/python" ]; then echo "$SIM_DIR/.venv/bin/python"
  fi
}
VENV_PY="$(venv_python)"
# A virtual environment copied from another machine does not run here: build a new one.
if [ -z "$VENV_PY" ] || ! "$VENV_PY" -c 'import sys' >/dev/null 2>&1; then
  rm -rf "$SIM_DIR/.venv"
  $PYTHON -m venv "$SIM_DIR/.venv" || fail "Could not create the Python virtual environment in $SIM_DIR/.venv"
  VENV_PY="$(venv_python)"
  ok "created .venv"
fi
if "$VENV_PY" -c 'import fastapi, uvicorn, httpx' >/dev/null 2>&1; then
  ok "packages already installed"
else
  "$VENV_PY" -m pip install --quiet --disable-pip-version-check -r "$SIM_DIR/sim_api/requirements.txt" || fail "pip could not install the simulator's packages. Check the internet connection and run ./setup.sh again."
  ok "installed fastapi, uvicorn, httpx"
fi

# ---------- 3. backend (Node) ----------
step "3/5 Backend (Node)"
cd "$API_DIR" || fail "Cannot open $API_DIR"
if [ -d node_modules/@bd-framework/bdf-server ] && [ -d node_modules/typeorm ]; then
  ok "packages present"
else
  note "installing packages (a few minutes the first time)"
  npm ci --no-audit --no-fund || fail "npm could not install the backend's packages. Check the internet connection. If the error says 401, 403 or 404 for an @bd-framework package, the key in $API_DIR/.npmrc is missing or no longer valid: ask the sender for a new one."
  ok "installed"
fi
if [ -f dist/Server.js ]; then
  ok "already built"
else
  npm run build-ts || fail "The backend did not compile."
  ok "built"
fi
if [ ! -f .env.dev ]; then
  cp .env.example .env.dev
  fail "The backend had no configuration, so $API_DIR/.env.dev was created from the example. Open it, fill in the database values, then run ./setup.sh again."
fi
ok ".env.dev present"

# ---------- 4. dashboard (Node) ----------
step "4/5 Dashboard (Node)"
cd "$WEB_DIR" || fail "Cannot open $WEB_DIR"
# Some of these packages are built per operating system. If the ones here do not load on this machine, install again.
if [ -f node_modules/vite/bin/vite.js ] && node -e 'require("rollup"); require("esbuild"); require("lightningcss"); require("@tailwindcss/oxide")' >/dev/null 2>&1; then
  ok "packages present"
else
  note "installing packages (a few minutes the first time)"
  rm -rf node_modules
  npm ci --no-audit --no-fund || fail "npm could not install the dashboard's packages. Check the internet connection and run ./setup.sh again."
  ok "installed"
fi
[ -f env/.env ] || fail "Missing $WEB_DIR/env/.env. Unzip again."
ok "env/.env present"

# ---------- 5. database ----------
step "5/5 Database"
cd "$API_DIR" || fail "Cannot open $API_DIR"
if $INIT_DB; then
  note "creating tables"
  ENV=dev npm run create-tables || fail "Could not create the tables. Check the DB_ values in $API_DIR/.env.dev."
  note "loading the default rules"
  ENV=dev npm run create-default-rules || fail "Could not load the default rules."
  ok "tables and default rules are in place"
fi
# Only opens a connection to the database's port and closes it. No login, nothing is changed.
node -e '
  require("dotenv").config({ path: ".env.dev", quiet: true });
  const host = process.env.DB_HOST, port = Number(process.env.DB_PORT || 5432);
  if (!host || host.startsWith("<")) { console.log("   note: DB_HOST is not filled in .env.dev"); process.exit(2); }
  const socket = require("net").connect({ host, port, timeout: 8000 });
  socket.on("connect", () => { console.log("   ok: the database answers at " + host + ":" + port); socket.destroy(); process.exit(0); });
  const bad = (why) => { console.log("   note: the database at " + host + ":" + port + " did not answer (" + why + ")"); process.exit(3); };
  socket.on("timeout", () => bad("timed out"));
  socket.on("error", (e) => bad(e.code || e.message));
'
DB_STATE=$?

printf '\n'
if [ "$DB_STATE" -ne 0 ]; then
  echo "Setup finished, but the database could not be reached."
  echo "Check the DB_ values in $API_DIR/.env.dev and that this network can reach the database, then run ./start.sh."
else
  echo "Setup finished. Next: ./start.sh"
fi
