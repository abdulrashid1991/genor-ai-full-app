#!/usr/bin/env bash
# KovaiDelivery: starts the simulator, the backend and the dashboard, then prints the addresses.
# Run after ./setup.sh. Keep this window open; press Ctrl+C to stop all three.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SIM_DIR="$ROOT/kovai-delivery-hackathon"
API_DIR="$ROOT/server-dev/bdp-kovai-application-service"
WEB_DIR="$ROOT/client-dev/bdp-kovai-admindashboard"
LOG_DIR="$ROOT/logs"
# To use other ports:  KOVAI_SIM_PORT=8101 KOVAI_API_PORT=4001 KOVAI_WEB_PORT=5174 ./start.sh
SIM_PORT="${KOVAI_SIM_PORT:-8100}"
API_PORT="${KOVAI_API_PORT:-4000}"
WEB_PORT="${KOVAI_WEB_PORT:-5173}"
PIDS=()

fail() { printf '\nNOT STARTED: %s\n' "$1" >&2; stop_all; exit 1; }

stop_one() {
  local pid="$1"
  kill -0 "$pid" 2>/dev/null || return 0
  # On Windows (Git Bash) end the whole process tree; elsewhere a plain kill is enough.
  if [ -r "/proc/$pid/winpid" ] && command -v taskkill >/dev/null 2>&1; then
    taskkill //PID "$(cat "/proc/$pid/winpid")" //T //F >/dev/null 2>&1
  fi
  kill "$pid" 2>/dev/null
}
stop_all() {
  [ "${#PIDS[@]}" -gt 0 ] || return 0
  for pid in "${PIDS[@]}"; do stop_one "$pid"; done
  PIDS=()
}
on_exit() { printf '\nStopping the simulator, the backend and the dashboard...\n'; stop_all; echo "Stopped."; exit 0; }
trap on_exit INT TERM

# Is something already listening on this port?
port_in_use() {
  node -e '
    const s = require("net").connect({ host: "127.0.0.1", port: Number(process.argv[1]), timeout: 1500 });
    s.on("connect", () => { s.destroy(); process.exit(0); });
    s.on("error", () => process.exit(1));
    s.on("timeout", () => process.exit(1));
  ' "$1" >/dev/null 2>&1
}

# wait_for <name> <url> <seconds> <pid> <log file>
wait_for() {
  local name="$1" url="$2" seconds="$3" pid="$4" log="$5" waited=0
  printf '   waiting for the %s' "$name"
  while [ "$waited" -lt "$seconds" ]; do
    if curl -sf -o /dev/null -m 3 "$url"; then printf ' ready\n'; return 0; fi
    if ! kill -0 "$pid" 2>/dev/null; then
      printf ' stopped\n\n--- last lines of %s ---\n' "$log"; tail -n 25 "$log"
      fail "The $name stopped while starting. The lines above are from its log."
    fi
    printf '.'; sleep 1; waited=$((waited + 1))
  done
  printf ' no answer\n\n--- last lines of %s ---\n' "$log"; tail -n 25 "$log"
  fail "The $name did not answer within $seconds seconds. The lines above are from its log."
}

# ---------- checks ----------
command -v node >/dev/null 2>&1 || fail "Node.js is not installed. Run ./setup.sh first."
command -v curl >/dev/null 2>&1 || fail "curl is not installed. It comes with Git Bash, macOS and most Linux systems."
if [ -x "$SIM_DIR/.venv/Scripts/python.exe" ]; then VENV_PY="$SIM_DIR/.venv/Scripts/python.exe"
elif [ -x "$SIM_DIR/.venv/bin/python" ]; then VENV_PY="$SIM_DIR/.venv/bin/python"
else fail "The simulator is not set up. Run ./setup.sh first."
fi
[ -f "$API_DIR/dist/Server.js" ] || fail "The backend is not built. Run ./setup.sh first."
[ -f "$API_DIR/.env.dev" ] || fail "The backend has no .env.dev. Run ./setup.sh first."
[ -f "$WEB_DIR/node_modules/vite/bin/vite.js" ] || fail "The dashboard is not set up. Run ./setup.sh first."
for entry in "simulator:$SIM_PORT" "backend:$API_PORT" "dashboard:$WEB_PORT"; do
  if port_in_use "${entry#*:}"; then
    fail "Port ${entry#*:} (needed by the ${entry%%:*}) is already in use. Close the program using it (or an earlier ./start.sh), or pick other ports as shown at the top of this script."
  fi
done
mkdir -p "$LOG_DIR"

# ---------- start ----------
echo "Starting KovaiDelivery (logs in $LOG_DIR)"

cd "$SIM_DIR" || fail "Cannot open $SIM_DIR"
PYTHONIOENCODING=utf-8 "$VENV_PY" -m uvicorn sim_api.app:app --host 127.0.0.1 --port "$SIM_PORT" >"$LOG_DIR/simulator.log" 2>&1 &
PIDS+=($!)
wait_for "simulator" "http://127.0.0.1:$SIM_PORT/health" 60 "${PIDS[0]}" "$LOG_DIR/simulator.log"

cd "$API_DIR" || fail "Cannot open $API_DIR"
ENV=dev PORT="$API_PORT" SIM_API_URL="http://127.0.0.1:$SIM_PORT" node dist/Server.js >"$LOG_DIR/backend.log" 2>&1 &
PIDS+=($!)
wait_for "backend" "http://127.0.0.1:$API_PORT/kovai/ping" 90 "${PIDS[1]}" "$LOG_DIR/backend.log"

cd "$WEB_DIR" || fail "Cannot open $WEB_DIR"
VITE_APPLICATION_SERVICE_URL="http://localhost:$API_PORT/kovai/graphql" VITE_SIMULATION_URL="http://localhost:$API_PORT/kovai/1.0.0/simulation" node node_modules/vite/bin/vite.js --port "$WEB_PORT" --strictPort >"$LOG_DIR/dashboard.log" 2>&1 &
PIDS+=($!)
wait_for "dashboard" "http://localhost:$WEB_PORT/kovai/admindashboard/" 90 "${PIDS[2]}" "$LOG_DIR/dashboard.log"

cat <<URLS

Everything is running.

  Open this:   http://localhost:$WEB_PORT/kovai/admindashboard/

  What to do there is in INSTRUCTIONS.html (or INSTRUCTIONS.md) next to this script.

  Also available:
    Backend GraphQL     http://localhost:$API_PORT/kovai/graphql
    Backend REST        http://localhost:$API_PORT/kovai/1.0.0/simulation
    Simulator API docs  http://127.0.0.1:$SIM_PORT/docs

  Keep this window open. Press Ctrl+C to stop everything.
URLS

# Stay up until Ctrl+C, and say so if one of the three stops on its own.
NAMES=("simulator" "backend" "dashboard")
while true; do
  for i in 0 1 2; do
    if ! kill -0 "${PIDS[$i]}" 2>/dev/null; then
      printf '\nThe %s stopped. Last lines of its log:\n' "${NAMES[$i]}"
      tail -n 25 "$LOG_DIR/${NAMES[$i]}.log"
      stop_all
      exit 1
    fi
  done
  sleep 2
done
