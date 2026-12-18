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
| API | Node.js, Express, Sequelize, MySQL, bcryptjs, jsonwebtoken, qrcode, expo-server-sdk |
| Tests | Jest, Supertest, SQLite in memory |

## 🧱 Project structure

```
├─ App.js               # Navigation and push token registration
├─ views/               # Screens: Home, Login, Rastreio, restricted area
├─ services/api.js      # API calls and session storage (token only)
├─ config/
│  ├─ app.js            # App settings (from app.config.js / .env)
│  └─ database.js       # Sequelize settings (from .env)
├─ server/
│  ├─ app.js            # Express routes
│  ├─ auth.js           # JWT sign / verify middleware
│  └─ index.js          # API entry point
├─ models/  migrations/ # Sequelize models and migrations
└─ app.config.js        # Expo config, reads .env
```

## 🚀 Getting started

```bash
git clone https://github.com/LeoTolotti/lottilog-tracking-app.git
cd lottilog-tracking-app
npm install --legacy-peer-deps
cp .env.example .env    # fill in the database, JWT secret and API URL
```

**API** (needs MySQL):

```bash
npm run db:migrate
npm run server
```

**App**: set `API_URL` in `.env` to your computer's LAN IP so the phone can reach the API, then:

```bash
npm start
```

**Tests** (no database needed, they use SQLite in memory):

```bash
npm test
```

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

## 🧠 Technical decisions

- **Transparent password upgrade**: accounts created before hashing still log in; their password is re-hashed with bcrypt on the first successful login, so no reset was needed.
- **The user comes from the JWT**, never from the request body, so a client cannot act on behalf of someone else.
- **Biometrics unlock a saved token** instead of re-sending a stored password.
- **App factory + in-memory SQLite in tests**: the API is tested without MySQL, and CI needs no database service.

## ⚠️ Known limitations

- **Expo SDK 48 is outdated**: recent Expo Go versions no longer open it, so running the app needs a development build or an SDK upgrade (the next step).
- **App and API share one `package.json`**; they would be cleaner as separate packages.
- **Read endpoints use `POST`** (`/searchProduct`, `/rastreio`) instead of `GET` with parameters.
- **No rate limiting** on the public `/rastreio`, `/token` and `/login` routes.
- **Push receipts are not checked**, so invalid tokens are never removed.
- **Only the API has tests**; the screens are untested.
- **The interface is in Portuguese only.**

## 🔮 Roadmap

- Upgrade to the current Expo SDK
- Split the app and the API into separate packages
- Rate limiting and REST-style read endpoints
- Clean up invalid push tokens from receipts
- Screen tests

## 📄 License

MIT. See [LICENSE](LICENSE).

---

Built by [Leonardo Tolotti](https://www.linkedin.com/in/leonardotolotti).
