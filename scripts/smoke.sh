#!/usr/bin/env bash
# The image is the page's files under /bento and nothing else: the shell, the
# manifest, the hashed assets, and no server. s5n copies that directory into
# its own image, so this is the layout it relies on.
#
# usage: scripts/smoke.sh <image>
set -euo pipefail

image="${1:?usage: scripts/smoke.sh <image>}"
name="bento-smoke-$$"
list="$(mktemp)"

cleanup() {
  docker rm --force "${name}" >/dev/null 2>&1 || true
  rm -f "${list}"
}
trap cleanup EXIT

fail() {
  printf 'smoke: %s\n' "$1" >&2
  exit 1
}

# A scratch image has no command; create needs one, and nothing ever starts it.
docker create --name "${name}" "${image}" /none >/dev/null
docker export "${name}" | tar -t > "${list}"

grep -qx 'bento/index.html' "${list}" || fail 'no /bento/index.html'
grep -qx 'bento/manifest.webmanifest' "${list}" || fail 'no /bento/manifest.webmanifest'
grep -q '^bento/_app/immutable/' "${list}" || fail 'no hashed assets under /bento/_app/immutable/'
outside=$(grep -v -e '^bento/' -e '^bento$' -e '^\.dockerenv$' -e '^dev/' -e '^etc/' -e '^proc/' -e '^sys/' "${list}" || true)
[[ -z ${outside} ]] || fail "files outside /bento: ${outside}"
docker cp "${name}:/bento/index.html" - | tar -xO | grep -q '<title>s5n' || fail 'index.html is not the shell'

printf 'smoke: %s holds the page under /bento and nothing else (%s files)\n' "${image}" "$(grep -c '^bento/.*[^/]$' "${list}")"
