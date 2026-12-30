# Deploy Hunah

Compose stack for the API, PostgreSQL, Redis, LiveKit, and tileserver.

| Host | Service |
|---|---|
| `api.example.com` | Laravel 13 API (`/api/v1`) |
| `livekit.example.com` | LiveKit signaling |
| `tiles.example.com` | Map styles and offline tiles |

Use a reverse proxy for TLS on these hosts and connect it to the Compose network. LiveKit media uses TCP 7881 and UDP 7882.

## Configuration

- Copy `.env.example` to `.env` and set the values. Never commit `.env`.
- Copy `livekit.yaml.example` to `livekit.yaml` and set the same API key and secret as `.env`.
- Add `secrets/firebase-service-account.json` when Firebase Cloud Messaging is enabled.
- Add `tiles/data/hunah.mbtiles` for offline Hijaz tiles.
- Add `wireguard/peers.json` with client peer configs for the VPN feature.

## Release

```bash
cd deploy
chmod +x release.sh backup.sh entrypoint.sh
./release.sh
curl -fsS https://api.example.com/api/v1/health
```

`release.sh` builds the app image, waits for PostgreSQL, runs migrations, imports WireGuard peers when `wireguard/peers.json` exists, starts the services, and caches configuration.

## Backup

```bash
cd deploy
./backup.sh
```
