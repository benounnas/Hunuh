#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f .env ]; then
    echo "Missing deploy/.env. Copy .env.example and fill it first."
    exit 1
fi

if [ ! -f livekit.yaml ]; then
    echo "Missing deploy/livekit.yaml. Copy livekit.yaml.example and fill the API key and secret."
    exit 1
fi

mkdir -p secrets

docker compose build app
docker compose up -d db redis
until docker compose exec -T db sh -c 'pg_isready -U "$POSTGRES_USER"' >/dev/null 2>&1; do
    sleep 2
done
docker compose run --rm app php artisan migrate --force
if [ -f wireguard/peers.json ]; then
    docker compose run --rm -v "$PWD/wireguard:/vpn:ro" app php artisan hunah:import-vpn-peers /vpn/peers.json
fi
docker compose up -d app livekit tileserver
sleep 3
docker compose exec -T app php artisan optimize

echo "Release complete. Check https://api.example.com/api/v1/health and https://tiles.example.com/data/openmaptiles.json"
