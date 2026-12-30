# Hunah

![Hunah banner](app/assets/banner.png)

Hunah is a group locator app for Android. It provides live location inside groups, group alerts, a WireGuard VPN toggle, one-to-one voice and video calls, voice notes, offline maps for Mecca and Medina, and an Umrah places guide. Arabic (RTL) is the default language. French is the second language. The interface uses large text and large touch targets for elderly users.

## Purpose

This app was built for a real need: to help locate elder family members during Umrah when there is a risk of getting lost. They already have a phone and an internet connection, but setting up other locator apps can be hard for them. We built this fullstack app to make group location sharing simple.

The app is group oriented. It works for families and for other consent-based groups, such as travel groups during Umrah.

The idea was inspired by the family location feature in iOS.

## Consent and privacy notice

**Important: use this app only with clear consent.**

- The person being located must give clear consent before location sharing starts.
- Do not use this app to locate anyone without their consent.
- Do not use this app for stalking, spying, or any illegal purpose.
- The app shows a mandatory notification while location sharing is active, so the person always knows that location sharing is on.
- The group admin and group members must agree on how the app is used before sharing location.

## Legal and responsibility

This project is provided for lawful, consent-based family and group safety use. You are responsible for how you use it and for complying with local laws.

The authors and contributors are not responsible for illegal use, misuse, use without consent, or any damage caused by the use of this software. See `LICENSE` for the full MIT license terms (no warranty, no liability).

## Repository layout

The source code lives at the repository root.

| Path | Purpose |
|---|---|
| `app/` | Expo SDK 57 Android app (Expo Router, strict TypeScript, Bun, Jest). Routes: `app/src/app`. Screens: `app/src/screens`. Design tokens: `app/src/design/tokens.json` and `app/src/design/tokens.ts`. Native modules: `app/modules/hunah-vpn`, `app/modules/hunah-calls`. |
| `backend/` | Laravel 13 API at `/api/v1` (Sanctum). PostgreSQL 17 in production, SQLite in tests. Docker Compose for local commands. No web admin panel. |
| `deploy/` | Production Compose stack (API, PostgreSQL, Redis, LiveKit, tileserver) and deploy scripts. |
| `Makefile` | Main commands for local run, tests, APK builds, and production build. Run `make` from the repository root. |

Package id: `com.example.hunah`. Production API domain: `api.example.com`.

## Prerequisites

Install these tools before you build or run the app:

- Docker and Docker Compose (backend and backend tests).
- Bun (app dependencies and app commands).
- Java JDK and Android SDK (Android APK builds).
- `adb` (install and run on a connected device).
- A reverse proxy with TLS for server deployment (for example Nginx or Caddy).

## 1. Get the source and prepare secret files

1. Clone the repository.
2. Create the local secret and config files. These files contain secrets. Do not commit them.

| File | Purpose |
|---|---|
| `app/credentials/google-services.json` | Firebase config for the Android app. |
| `app/credentials/keystore.env` | Release keystore values (`HUNAH_RELEASE_KEYSTORE`, `HUNAH_RELEASE_KEYSTORE_PASS`, `HUNAH_RELEASE_KEY_ALIAS`, `HUNAH_RELEASE_KEY_PASS`). Set file mode to 600. |
| `deploy/.env` | Server environment. Copy from `deploy/.env.example` and set values. |
| `deploy/livekit.yaml` | LiveKit config. Copy from `deploy/livekit.yaml.example`. Use the same API key and secret as `deploy/.env`. |
| `deploy/secrets/firebase-service-account.json` | Firebase service account for FCM (only when FCM is enabled). |
| `deploy/tiles/data/hunah.mbtiles` | Offline Hijaz map tiles. |
| `deploy/wireguard/peers.json` | WireGuard peer configs for the VPN feature. |

## 2. Run the backend locally

Run these commands from the repository root:

```sh
make backend
```

This starts the Laravel dev server in Docker at `http://localhost:8060`. Health check:

```sh
curl -fsS http://localhost:8060/api/v1/health
```

Create a clean database with seed data:

```sh
make fresh
```

Run backend tests and code format (Docker, no host PHP):

```sh
docker compose -f backend/docker-compose.yml run --rm -T app php artisan test --compact
docker compose -f backend/docker-compose.yml run --rm -T app ./vendor/bin/pint
```

## 3. Install app dependencies and run checks

Run these commands from `app/`:

```sh
cd app
bun install
bun run typecheck
bun run test
bun run lint
bun run export:web
```

All four checks (`typecheck`, `test`, `lint`, `export:web`) must pass before you build a release APK.

## 4. Run the app on a device (development)

Connect an Android device with USB debugging, or start an emulator. Then run from the repository root:

```sh
make serve
```

`make serve` does three actions:
1. Starts the backend (`make backend`).
2. Sets `adb reverse` for ports 8060 and 8081.
3. Starts Expo with `EXPO_PUBLIC_API_URL=http://<your-local-ip>:8060`.

If the backend is already running, start only Expo:

```sh
make mobile
```

You can override the API URL:

```sh
make serve API_URL=http://192.168.1.10:8060
```

## 5. Build an Android APK

Run build commands from the repository root. The build embeds `EXPO_PUBLIC_API_URL` into the app bundle at build time. A new API URL requires a new build.

### Local test APK

```sh
make apk-local API_URL=https://api.example.com
```

Output: `build/hunah-local.apk`.

`make apk-local` runs Expo prebuild, builds a release APK with Gradle, and copies the APK to `build/`. It uses debug signing when release keystore variables are not set.

### Production release APK (signed)

1. Export the keystore variables and build the APK:

```sh
set -a && source app/credentials/keystore.env && set +a
make prod
```

Output: `build/hunah-production.apk`.

`make prod` refuses to build when the release keystore is missing.

3. Verify the APK:

```sh
make prod-verify
```

`make prod-verify` checks:
- the APK signer certificate,
- the embedded API origin (`https://api.example.com`),
- that cleartext traffic is disabled,
- that native code exists for `armeabi-v7a`, `arm64-v8a`, `x86`, and `x86_64`.

### Build rules

- Do not edit generated files in `app/android/`.
- Change native/build configuration in `app/app.json`, `app/plugins/`, or `app/modules/`.
- Do not put keystore passwords or API keys in chat, docs, or committed files.

## 6. Deploy the server stack

The production stack runs the API, PostgreSQL, Redis, LiveKit, and tileserver. Host mapping:

| Host | Service |
|---|---|
| `api.example.com` | Laravel API (`/api/v1`) |
| `livekit.example.com` | LiveKit signaling |
| `tiles.example.com` | Map styles and offline tiles |

### Configure

1. Copy `deploy/.env.example` to `deploy/.env` and set values.
2. Copy `deploy/livekit.yaml.example` to `deploy/livekit.yaml`. Use the same API key and secret as `.env`.
3. Add `deploy/secrets/firebase-service-account.json` when FCM is enabled.
4. Add `deploy/tiles/data/hunah.mbtiles` for offline Hijaz tiles.
5. Add `deploy/wireguard/peers.json` for VPN peer configs.

### Release

```sh
cd deploy
chmod +x release.sh backup.sh entrypoint.sh
./release.sh
curl -fsS https://api.example.com/api/v1/health
```

`release.sh` builds the app image, waits for PostgreSQL, runs migrations, imports WireGuard peers when `wireguard/peers.json` exists, starts the services, and caches configuration.

### Network and TLS

- Put a reverse proxy in front of the stack for TLS on `api.example.com`, `livekit.example.com`, and `tiles.example.com`.
- Connect the reverse proxy to the Compose network.
- Open TCP 7881 and UDP 7882 for LiveKit media.

### Backup

```sh
cd deploy
./backup.sh
```

## Operating notes

- Firebase app config: `app/credentials/google-services.json`. Firebase service account: `deploy/secrets/firebase-service-account.json`. Never commit either file.
- Keep `deploy/README.md` accurate when deployment configuration changes.
- Product truth is the code. Do not create `plan/` notes unless asked.
- For agent and project conventions, see `AGENTS.md`.
