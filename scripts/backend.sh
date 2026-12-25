#!/usr/bin/env bash
# Start or stop the backend for local front-end work, with small heaps so it fits in 16 GB.
#   scripts/backend.sh start [service...]   default: every service a page needs
#   scripts/backend.sh stop                 stops only what this script started
#   scripts/backend.sh status
# First build the jars:  ./mvnw -q -T 3 -DskipTests package
# and start the containers:  docker compose -f infra/docker-compose.yml start
set -uo pipefail
APP=$(cd "$(dirname "$0")/.." && pwd)
# The backend: BACKEND_DIR, or the folder above, or Zleark-Collection-API next to this app.
for dir in "${BACKEND_DIR:-}" "$APP/.." "$APP/../Zleark-Collection-API"; do [[ -n "$dir" && -d "$dir/config-repo" ]] && break; dir=; done
[[ -z "$dir" ]] && { echo "The backend folder is not found. Set BACKEND_DIR to it."; exit 1; }
cd "$dir" || exit 1
RUN=$APP/.backend; mkdir -p "$RUN"
export JAVA_HOME="${JAVA_HOME_25:-$(/usr/libexec/java_home -v 25 2>/dev/null || echo "${JAVA_HOME:-}")}"
export SPRING_PROFILES_ACTIVE="${SPRING_PROFILES_ACTIVE:-dev}"
# The local Postgres allows few connections; no Tempo container is needed.
export SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE=4 SPRING_DATASOURCE_HIKARI_MINIMUM_IDLE=1
# Register with 127.0.0.1, so a change of Wi-Fi does not break the calls between services.
export EUREKA_INSTANCE_IP_ADDRESS=127.0.0.1 EUREKA_INSTANCE_PREFER_IP_ADDRESS=true
export MANAGEMENT_TRACING_EXPORT_OTLP_ENABLED=false
# Without real Bakong values use made-up ones and a local stand-in, so test codes never reach the bank.
if [[ -z "${BAKONG_TOKEN:-}" || -z "${BAKONG_ACCOUNT_ID:-}" ]]; then
  FAKE_BAKONG=1
  export BAKONG_TOKEN=local-test BAKONG_ACCOUNT_ID=zleerk_local_test@test BAKONG_BASE_URL=http://127.0.0.1:8999
fi
ALL="user-service product-service pricing-service inventory-service order-service payment-service pos-service promotion-service store-service media-service cart-service shipping-service search-service supplier-service report-service loyalty-service"

port() { sed -n 's/^  port: *\([0-9]*\).*/\1/p' "config-repo/$1.yml" 2>/dev/null | head -1; }
port_of() { case "$1" in config-server) echo 8888;; discovery-server) echo 8761;; *) port "$1";; esac; }
up() { curl -sf -m 2 "http://localhost:$(port_of "$1")/actuator/health" >/dev/null 2>&1; }
launch() {
  up "$1" && return 0
  local jar; jar=$(ls {services,platform}/"$1"/target/*.jar 2>/dev/null | grep -v -- '-plain\|original' | head -1)
  [[ -z "$jar" ]] && { echo "no jar for $1"; return 1; }
  nohup "$JAVA_HOME/bin/java" -Xms32m -Xmx"${HEAP:-224m}" -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k \
    -jar "$jar" >"$RUN/$1.log" 2>&1 &
  echo $! >"$RUN/$1.pid"
}
# Waits at most 45 s, and not at all for a service that already stopped.
wait_up() {
  local s
  for s in "$@"; do
    for _ in $(seq 1 45); do
      up "$s" && { echo "up   $s"; continue 2; }
      [[ -e "$RUN/$s.pid" ]] && ! kill -0 "$(cat "$RUN/$s.pid")" 2>/dev/null && break
      sleep 1
    done
    echo "DOWN $s (see $RUN/$s.log)"
  done
}

case "${1:-}" in
  start) shift; list="${*:-$ALL}"
    if [[ -n "${FAKE_BAKONG:-}" ]] && ! curl -s -m 1 http://127.0.0.1:8999 >/dev/null; then
      nohup node "$APP/scripts/fake-bakong.mjs" >"$RUN/fake-bakong.log" 2>&1 & echo $! >"$RUN/fake-bakong.pid"
    fi
    launch config-server; wait_up config-server
    launch discovery-server; wait_up discovery-server
    # waves of 4, so the start does not overload the computer
    set -- api-gateway $list
    while (($#)); do wave=("${@:1:4}"); shift "${#wave[@]}"; for s in "${wave[@]}"; do launch "$s"; done; wait_up "${wave[@]}"; done ;;
  stop) for f in "$RUN"/*.pid; do [[ -e $f ]] || continue; kill "$(cat "$f")" 2>/dev/null; rm "$f"; done ;;
  status) for f in "$RUN"/*.pid; do s=$(basename "$f" .pid); [[ $s == fake-bakong ]] && continue; up "$s" && echo "up   $s" || echo "DOWN $s"; done ;;
  *) sed -n 2,7p "$APP/scripts/backend.sh"; exit 1 ;;
esac
