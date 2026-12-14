#!/usr/bin/env bash
# The image serves the page the way the chart runs it: read-only, with only
# /tmp writable, as nginx's unprivileged uid. It answers the shell at /, falls
# back to the shell for a client route, and serves the manifest as JSON.
#
# usage: scripts/smoke.sh <image>
set -euo pipefail

image="${1:?usage: scripts/smoke.sh <image>}"
name="bento-smoke-$$"

cleanup() {
  status=$?
  if [[ ${status} -ne 0 ]]; then
    docker logs "${name}" >&2 || true
  fi
  docker rm --force "${name}" >/dev/null 2>&1 || true
  exit "${status}"
}
trap cleanup EXIT

docker run --detach --name "${name}" --read-only --tmpfs /tmp \
  --publish 127.0.0.1::8080 "${image}" >/dev/null
port=$(docker port "${name}" 8080/tcp | head -n1 | cut -d: -f2)
base="http://127.0.0.1:${port}"

for _ in $(seq 1 30); do
  if curl --silent --fail --output /dev/null "${base}/"; then
    break
  fi
  sleep 1
done

fail() {
  printf 'smoke: %s\n' "$1" >&2
  exit 1
}

curl --silent --fail "${base}/" | grep --quiet '<title>s5n' || fail '/ is not the shell'
curl --silent --fail "${base}/some/client/route" | grep --quiet '<title>s5n' ||
  fail 'a client route does not fall back to the shell'
curl --silent --fail --head "${base}/manifest.webmanifest" |
  grep --quiet --ignore-case '^content-type: application/manifest+json' ||
  fail 'the manifest is not served as a manifest'

user=$(docker exec "${name}" id -u)
[[ ${user} == 101 ]] || fail "nginx runs as uid ${user}, not 101"

printf 'smoke: %s serves the page read-only as uid 101\n' "${image}"
