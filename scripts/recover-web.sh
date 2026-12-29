#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

docker compose config -q
if ! docker info --format '{{.ServerVersion}}' >/dev/null; then
  echo "Docker Engine tidak dapat diakses dari terminal ini. Context aktif: $(docker context show)" >&2
  exit 1
fi

diagnose() {
  docker compose ps -a web >&2 || true
  docker compose logs --no-color --tail 60 web >&2 || true
  exit 1
}

docker compose --progress plain up --build -d --wait --wait-timeout 90 web || diagnose
base="http://$(docker compose port web 80)"
check() {
  if ! curl --noproxy '*' --fail --silent --show-error --max-time 10 "$base$1" | grep -F "$2" >/dev/null; then
    echo "Respons tidak sesuai untuk $base$1" >&2
    diagnose
  fi
}
check / 'id="home"'
check /assets/js/main.js 'fetchProjects'
check /admin/ '/admin/assets/'
check /admin/dashboard 'id="root"'
echo "Web siap di $base/ dan $base/admin/"
