# 📦 LottiLog: Package Tracking App

A mobile app for tracking shipments, built with **React Native (Expo)** and a **Node.js + Express** API. Staff register packages with a QR code and update their location from the phone's GPS; customers look up a code and get push notifications.

[![CI](https://github.com/LeoTolotti/lottilog-tracking-app/actions/workflows/ci.yml/badge.svg)](https://github.com/LeoTolotti/lottilog-tracking-app/actions/workflows/ci.yml)
![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)

## ✨ Features

**Customers**
- Look up a tracking code and see where the package is
- Receive push notifications (Expo Notifications)

**Staff (restricted area)**
- Sign in with password or **biometrics** (fingerprint / Face ID)
- Register a package and generate its **QR code**
- Scan a QR code and update the location from the **GPS** (reverse geocoding)
- Change password
- Web page to send push notifications to all devices or one device

## 🔐 Security

- Passwords are stored as **bcrypt** hashes. Accounts created before hashing are upgraded on their first login
- Login returns a **JWT**; every staff route requires it, and the user is taken from the token, never from the request body
- The app keeps only the token on the device (never the password); biometrics unlock the saved session
- Database credentials, JWT secret, API URL and Google key come from `.env`, not from the code

## 🛠 Tech stack

| Area | Libraries |
|---|---|
| App | React Native, Expo, React Navigation, React Native Paper |
| Device | expo-barcode-scanner, expo-location, expo-local-authentication, expo-notifications |
| API | Node.js, TypeScript, Express, Sequelize, MySQL, bcryptjs, jsonwebtoken, qrcode, expo-server-sdk |
| Tests | Jest, Supertest, SQLite in memory |

## 🧱 Project structure

Monorepo with npm workspaces and Turborepo:

```
├─ apps/
│  ├─ api/                 # @lottilog/api: Express + Sequelize, TypeScript
│  │  ├─ src/              # app.ts (routes), auth.ts (JWT), index.ts (entry)
│  │  │  └─ models/        # typed Sequelize models
│  │  ├─ migrations/       # plain JS, run by sequelize-cli
│  │  ├─ config/database.js
│  │  ├─ views/            # Handlebars admin page
│  │  └─ scripts/smoke.sh  # smoke test against a migrated MySQL
│  └─ mobile/              # @lottilog/mobile: Expo SDK 58, Expo Router, TypeScript
│     └─ src/              # app/ (screens), components/, hooks/, lib/ (API client, session)
├─ packages/
│  ├─ shared/              # @lottilog/shared: API contract (routes, zod schemas, response types)
│  └─ tsconfig/            # shared TypeScript settings
├─ legacy/
│  └─ mobile/              # Expo SDK 48 app, kept until the new app reaches parity
├─ docker-compose.yml      # MySQL 8.4 for local development
└─ turbo.json              # dev / test / lint / typecheck / build tasks
```

The legacy app is not a workspace: it keeps its own `package.json` and lockfile so its old dependencies stay out of the monorepo.

## 🚀 Getting started

```bash
git clone https://github.com/LeoTolotti/lottilog-tracking-app.git
cd lottilog-tracking-app
npm install
```

**Database** (MySQL 8.4 in Docker):

```bash
cp apps/api/.env.example apps/api/.env   # the defaults match docker-compose.yml
npm run db:up        # starts MySQL and waits until it is healthy
npm run db:migrate
```

**Run** the API and the app together (Metro for the app, `tsx watch` for the API):

```bash
cp apps/mobile/.env.example apps/mobile/.env   # point EXPO_PUBLIC_API_URL at your machine's IP
npm run dev
```

The app needs a development build (`npx expo run:ios` or `run:android` in `apps/mobile`), because it uses native modules such as the camera and secure storage.

**Checks** (no database needed, tests use SQLite in memory):

```bash
npm run typecheck && npm run lint && npm test
```

**Legacy app**: see `legacy/mobile` (install it there on its own with `npm ci`; it needs a development build, as Expo SDK 48 is outdated).

## 📡 API

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/login` | | Returns `{ user, token }` |
| `POST` | `/rastreio` | | Public lookup by tracking code |
| `POST` | `/token` | | Registers a device's Expo push token |
| `POST` | `/create` | ✔ | Registers a package, returns its QR code |
| `POST` | `/searchProduct` | ✔ | Finds a package by code |
| `POST` | `/update` | ✔ | Updates location and product name |
| `POST` | `/verifyPass` | ✔ | Changes the logged-in user's password |
| `POST` | `/notifications` | ✔ | Sends a push notification |

Request bodies are validated with the zod schemas in `packages/shared`; an invalid body gets `400` with `{ error, issues: [{ path, message }] }`. Staff routes check the token first.

## 🧠 Technical decisions

- **Transparent password upgrade**: accounts created before hashing still log in; their password is re-hashed with bcrypt on the first successful login, so no reset was needed.
- **The user comes from the JWT**, never from the request body, so a client cannot act on behalf of someone else.
- **Biometrics unlock a saved token** instead of re-sending a stored password.
- **App factory + in-memory SQLite in tests**: the unit tests run without MySQL; a separate CI job runs the migrations on MySQL 8.4 and smoke-tests the built API against it.

## ⚠️ Known limitations

- **The legacy app (Expo SDK 48) is kept for comparison** until the new app reaches parity; recent Expo Go versions no longer open it.
- **The admin page at `/` cannot send notifications yet**: its form posts to `/notifications`, which requires a JWT the page does not send.
- **Read endpoints use `POST`** (`/searchProduct`, `/rastreio`) instead of `GET` with parameters.
- **No rate limiting** on the public `/rastreio`, `/token` and `/login` routes.
- **Push receipts are not checked**, so invalid tokens are never removed.
- **Screens have no tests yet**; the app's tests cover the API client and helpers.
- **The interface is in Portuguese only.**

## 🔮 Roadmap

- Rate limiting and REST-style read endpoints
- Clean up invalid push tokens from receipts
- Screen tests

## 📄 License

MIT. See [LICENSE](LICENSE).

---

Built by [Leonardo Tolotti](https://www.linkedin.com/in/leonardotolotti).
