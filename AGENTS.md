# Hunah

Hunah is a group locator app for Android (families and travel groups): live location inside groups, group alerts, WireGuard VPN toggle, one-to-one voice and video calls, voice notes, offline maps for Mecca and Medina, and an Umrah places guide. Arabic RTL is the default language, French is the second language. Target users include elderly people, so text, touch targets and status banners are large.

For setup, local run, APK build, and deployment steps, see `README.md`.

## Layout

The source code lives at the repository root. Run `make` commands from the repository root.

| Path | Role |
|---|---|
| `app/` | Expo SDK 57 Android app (Expo Router, strict TypeScript, Bun, Jest Expo). Brand assets (hand-drawn logo SVG/PNG, app icon, adaptive icon, splash) live in `app/assets`. The shipped functional app lives in `app/src/app` (routes), `app/src/screens` (responsive screens on live data), `app/src/components`, `app/src/core`, `app/src/shared`, `app/src/i18n`. The local VPN native module is in `app/modules/hunah-vpn`. The local calls native module is in `app/modules/hunah-calls`. |
| `backend/` | Laravel 13 API at `/api/v1`: Sanctum, PostgreSQL 17 in production, SQLite in tests, Docker Compose for local commands. No web admin panel. |
| `deploy/` | Compose stack for the API, PostgreSQL, Redis, LiveKit, and tileserver. Configuration steps in `deploy/README.md`. |
| `Makefile` | Main commands for local run, tests, APK builds, and production build. |

No `plan/` directory currently exists; do not create notes files without being asked. Product truth is the code.

Package id: `com.example.hunah`. Domain: `api.example.com`.

## App rules

1. **Design tokens.** Colors, fonts, typography, radii, shadows, and spacing live only in `app/src/design/tokens.json` and `app/src/design/tokens.ts` (plus `app/src/design/types.ts` for the `MemberStatus` union). Never use raw hex, font, or shadow literals in screen code.
2. **Real runtime.** Maps use MapLibre with the online and offline styles (`tiles.example.com`), the VPN uses the local `HunahVpn` Expo module (WireGuard tunnel library), calls use the local `HunahCalls` module (native incoming call service, full-screen activity, per-app locale sync) plus LiveKit, tokens are persisted in `expo-secure-store`, and location tracking runs through `expo-location` background tasks. Group PIN is 4 digits to match the backend (`digits:4`).
3. **Group roles and accounts.** There is no seeded super-admin account. Each group has a leader (group admin, owns and changes the group PIN) and members. A user can hold an email, a phone number, or both; either signs in, and both are edited in the Profile screen (`PATCH /api/v1/me`). Role labels in the app are group leader (`قائد العائلة`) and group member (`فرد من العائلة`).
4. **Verification.** Run `bun run typecheck`, `bun run test`, `bun run lint`, and `bun run export:web` from `app/`. Before release, build and verify a production Android APK from the repository root with `make prod` and `make prod-verify` after sourcing `app/credentials/keystore.env` (from the repository root).

## Local commands

Run `make` commands from the repository root. The Makefile uses paths relative to the repository root.

Backend has no host PHP. Every Laravel command goes through Docker:

```sh
docker compose -f backend/docker-compose.yml run --rm -T app php artisan test --compact
docker compose -f backend/docker-compose.yml run --rm -T app php artisan migrate --force
docker compose -f backend/docker-compose.yml run --rm -T app ./vendor/bin/pint
```

App runs from `app/` with Bun:

```sh
cd app
bun run lint
bun run typecheck
bun run test
bun run export:web
```

APK builds from the repository root:

```sh
# Production release, signed with the release keystore
set -a && source app/credentials/keystore.env && set +a
make prod
make prod-verify

# Local API build for USB development (debug signing when release env is unset)
make apk-local API_URL=https://api.example.com
```

`make prod` runs `expo prebuild --platform android --clean` with the `HUNAH_RELEASE_*` env vars exported, then Gradle `assembleRelease` with the keystore gradle properties, and writes `build/hunah-production.apk`. `make apk-local` writes `build/hunah-local.apk`. `EXPO_PUBLIC_API_URL` is embedded at bundle time. Never edit generated `app/android/`; edit `app/app.json`, `app/plugins/`, and `app/modules/`. Keystore passwords and API keys never go in the chat or docs; `app/credentials/keystore.env` mode is 600 and gitignored.

## Operating rules

- Firebase: `app/credentials/google-services.json` for the Android app and a service account JSON for FCM (`FIREBASE_CREDENTIALS_PATH`, stored as `deploy/secrets/firebase-service-account.json` on the server). Never commit either file.
- Keep `deploy/README.md` accurate when deployment configuration changes.
- Keep `README.md` accurate when build or run steps change.
