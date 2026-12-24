# VTU App

A VTU (airtime and data) platform: a Django REST API backend and a React (Vite) frontend that installs as a PWA. Users fund a wallet by bank transfer and buy airtime and data with a transaction PIN. Admins manage plans, prices, pending transactions and announcements from the Django admin.

## Live demo

| Part | Link |
|------|------|
| Frontend | https://vtu-mobile-platform.vercel.app |
| Backend API docs | https://vtu-mobile-platform.onrender.com/api/docs/ |

> **Note:** The demo backend runs on Render's free tier, so the first request after a period of inactivity can take up to a minute. Free hosting also has monthly usage limits, so the demo may occasionally be unavailable.

## What it does

- **Accounts:** register, log in with email or phone number and password, logout, profile, change password, change transaction PIN, forgot password (one-time code by email)
- **Wallet:** one wallet per user, with a ledger that records every money movement
- **Funding:** bank transfer to a temporary account (Paystack Pay with Transfer), credited automatically through a signed webhook
- **Purchases:** airtime and data with PIN confirmation; data plans are grouped by network and plan type (for example SME, Gifting, Data Share) and shown exactly as named in the admin
- **History:** every transaction with a status of Successful, Pending, Failed or Refunded
- **Notifications:** Web Push notifications for wallet funding and settled purchases, and admin announcements that can be sent as push
- **Admin tools:** settle pending transactions, load provider plans, set plan prices, activate plans, review funding requests, post announcements
- **PWA:** installable and works like a mobile app
- **Mobile app:** a React Native app that uses the same API is in development

## How money is kept safe

- A wallet is credited only by a verified payment webhook, and the same payment can never credit twice.
- A purchase locks the wallet, debits first, and never holds a database lock while calling the provider.
- Only an explicit provider success counts as success, and only an explicit failure is refunded, exactly once.
- Anything unclear, including a timeout, stays **pending** for manual review in the admin.
- Provider modules store only a trimmed copy of each response, never personal data.

Details are in [`backend/README.md`](./backend/README.md).

## Structure

```
vtu-mobile-platform/
├── backend/      # Django REST API: see backend/README.md
├── frontend/     # React (Vite) PWA: see frontend/README.md
├── mobile/       # React Native Expo: see mobile/README.md
├── docs/         # planning notes, API contracts
└── .github/      # CI workflow for the backend
```

- **Backend setup, environment variables, deployment and admin guide:** [`backend/README.md`](./backend/README.md)
- **Frontend setup and screens:** [`frontend/README.md`](./frontend/README.md)
- **Mobile setup and screens:** [`mobile/README.md`](./mobile/README.md)

## Tech stack

| Layer | Tech |
|---|---|
| Backend | Django, Django REST Framework, Simple JWT |
| Frontend | React (Vite), react-router-dom, vite-plugin-pwa |
| Database | PostgreSQL (Neon) |
| Providers | DodoData, VTPass, SMEPlug (one active provider, chosen by a setting) |
| Payments | Paystack (Pay with Transfer) |
| Mobile | React Native (in development, same REST API) |
| Notifications | Web Push (VAPID, pywebpush, service worker) |
| Email | Resend (needs a verified domain) |
| API docs | drf-spectacular (Swagger / Redoc) |
| CI | GitHub Actions (checks, migration check, tests on Postgres) |
| Deployment | Render (API), Vercel (frontend) |

## Quick start

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS/Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Mobile:**
```bash
cd mobile
npm install
npx expo start
```

The frontend needs a `frontend/.env` file with `VITE_API_URL=http://127.0.0.1:8000/api` (and `VITE_VAPID_PUBLIC_KEY` if you want push notifications), and the backend needs a `backend/.env` file. The variables are listed in each folder's README. Never commit `.env` files or private keys.

The backend runs at `http://127.0.0.1:8000` and the frontend at `http://localhost:5173`.

**Run the tests** (use a local SQLite database so tests never touch a hosted one):
```bash
cd backend
DATABASE_URL=sqlite:///test_local.sqlite3 python manage.py test      # macOS/Linux
$env:DATABASE_URL="sqlite:///test_local.sqlite3"; python manage.py test   # Windows PowerShell
```

## Progress

- [x] Accounts: register, login, logout, profile
- [x] Accounts: login with email or phone number (no username)
- [x] Accounts: change password and change transaction PIN
- [x] Accounts: forgot password
- [x] Wallet and transaction ledger
- [x] Transaction history
- [x] Buy airtime
- [x] Buy data (network, plan type, plan)
- [x] Wallet funding (bank transfer)
- [x] Admin tools and announcements
- [x] PWA setup
- [x] Multiple providers (DodoData, VTPass, SMEPlug)
- [x] Backend CI on every pull request
- [x] Web Push notifications (built; real-device testing in progress)
- [x] Rate limit on login and registration
- [ ] Real email delivery (needs a verified domain)
- [ ] React Native mobile app (in development)
- [ ] Mobile app store release

## Build approach

Each feature followed the same flow before the next one started:

1. Build the Django API endpoint and test it
2. Build the React UI and test the integration
3. Add styling and test again

Changes go through a feature branch and a pull request, and CI must pass before merging.

## Author

**Huzaifa Sa'ad** ([@Houzsaad](https://github.com/Houzsaad))
