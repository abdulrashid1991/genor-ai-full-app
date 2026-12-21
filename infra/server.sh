#!/usr/bin/env bash
# Connect to the demo server and prepare it to run KovaiDelivery.
#
#   ./infra/server.sh connect [host]    open a shell on the server
#   ./infra/server.sh init    [host]    install Python, Node.js and the build tools
#   ./infra/server.sh check   [host]    show what is installed, change nothing
#
# The host comes from the command line, or from infra/server.env (see server.env.example).
# init can be run again at any time; it only installs what is missing.
set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -f "$HERE/server.env" ] && . "$HERE/server.env"

COMMAND="${1:-}"
HOST="${2:-${KOVAI_SERVER_HOST:-}}"
USER_NAME="${KOVAI_SERVER_USER:-ubuntu}"
KEY="${KOVAI_SERVER_KEY:-$HERE/genor-ai-demo.pem}"
NODE_MAJOR="${KOVAI_NODE_MAJOR:-24}"

fail() { echo "Error: $*" >&2; exit 1; }

usage() {
  sed -n '2,9p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  exit 1
}

case "$COMMAND" in connect|init|check) ;; *) usage ;; esac
[ -n "$HOST" ] || fail "no server address. Pass it after the command, or set KOVAI_SERVER_HOST in infra/server.env."
[ -f "$KEY" ] || fail "key file not found: $KEY"
command -v ssh >/dev/null 2>&1 || fail "ssh is not installed."
case "$NODE_MAJOR" in ''|*[!0-9]*) fail "KOVAI_NODE_MAJOR must be a number, got '$NODE_MAJOR'." ;; esac

# ssh refuses a key that other users can read.
chmod 600 "$KEY" 2>/dev/null || true

SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 -o ServerAliveInterval=30)
TARGET="$USER_NAME@$HOST"

if [ "$COMMAND" = connect ]; then
  exec "${SSH[@]}" "$TARGET"
fi

echo "Server: $TARGET"
"${SSH[@]}" "$TARGET" "MODE=$COMMAND NODE_MAJOR=$NODE_MAJOR bash -s" <<'REMOTE'
set -uo pipefail
fail() { echo "Error: $*" >&2; exit 1; }
step() { echo; echo "== $*"; }

. /etc/os-release 2>/dev/null || fail "cannot tell which Linux this is (/etc/os-release is missing)."

python_ok() { "$1" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' >/dev/null 2>&1; }
find_python() {
  for candidate in python3 python python3.12 python3.11; do
    if command -v "$candidate" >/dev/null 2>&1 && python_ok "$candidate"; then echo "$candidate"; return; fi
  done
}
node_ok() {
  command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -ge "$NODE_MAJOR" ]
}

report() {
  step "Installed on $PRETTY_NAME"
  PY="$(find_python)"
  if [ -n "$PY" ]; then echo "Python   $($PY --version 2>&1 | cut -d' ' -f2) ($(command -v "$PY"))"; else echo "Python   3.10 or newer is MISSING"; fi
  if [ -n "$PY" ] && "$PY" -c 'import venv, ensurepip' >/dev/null 2>&1; then echo "venv/pip ok"; else echo "venv/pip MISSING"; fi
  if command -v node >/dev/null 2>&1; then echo "Node.js  $(node -v)"; else echo "Node.js  MISSING"; fi
  if command -v npm >/dev/null 2>&1; then echo "npm      $(npm -v 2>/dev/null)"; else echo "npm      MISSING"; fi
  for tool in git curl unzip make gcc; do
    if command -v "$tool" >/dev/null 2>&1; then echo "$tool: ok"; else echo "$tool: MISSING"; fi
  done
}

if [ "$MODE" = check ]; then report; exit 0; fi

sudo -n true 2>/dev/null || fail "this user cannot run sudo without a password, which the install needs."

case "$ID" in
  ubuntu|debian)
    export DEBIAN_FRONTEND=noninteractive
    step "System packages (apt)"
    sudo apt-get update -y || fail "apt-get update failed."
    sudo -E apt-get install -y python3 python3-venv python3-pip curl git unzip build-essential ca-certificates \
      || fail "apt could not install the system packages."
    if node_ok; then
      step "Node.js $(node -v) is already installed"
    else
      step "Node.js $NODE_MAJOR (NodeSource)"
      curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | sudo -E bash - || fail "could not add the Node.js package source."
      sudo -E apt-get install -y nodejs || fail "apt could not install Node.js."
    fi
    ;;
  amzn|rhel|centos|rocky|almalinux|fedora)
    PKG=dnf; command -v dnf >/dev/null 2>&1 || PKG=yum
    step "System packages ($PKG)"
    # curl is left alone: Amazon Linux ships curl-minimal, which conflicts with the full package.
    sudo $PKG install -y git unzip tar make gcc gcc-c++ ca-certificates || fail "$PKG could not install the system packages."
    if [ -z "$(find_python)" ]; then
      step "Python 3.11"
      sudo $PKG install -y python3.11 python3.11-pip || fail "$PKG could not install Python 3.11."
    fi
    # The system's python3 may be older than 3.10 and must stay as it is, so the app's
    # setup.sh finds the newer one under the name "python".
    if ! command -v python3 >/dev/null 2>&1 || ! python_ok python3; then
      NEWER="$(command -v python3.12 || command -v python3.11 || true)"
      [ -n "$NEWER" ] && sudo ln -sf "$NEWER" /usr/local/bin/python
    fi
    if node_ok; then
      step "Node.js $(node -v) is already installed"
    else
      step "Node.js $NODE_MAJOR (NodeSource)"
      curl -fsSL "https://rpm.nodesource.com/setup_${NODE_MAJOR}.x" | sudo bash - || fail "could not add the Node.js package source."
      sudo $PKG install -y nodejs || fail "$PKG could not install Node.js."
    fi
    ;;
  *)
    fail "unsupported Linux '$ID'. Supported: Ubuntu, Debian, Amazon Linux, RHEL and its relatives."
    ;;
esac

report
PY="$(find_python)"
[ -n "$PY" ] && "$PY" -c 'import venv, ensurepip' >/dev/null 2>&1 || fail "Python 3.10 or newer with venv and pip is still missing."
node_ok || fail "Node.js $NODE_MAJOR or newer is still missing."
echo
echo "The server is ready. Next: copy the app to it and run ./setup.sh there."
REMOTE
