# AnasDataSub Mobile

The Android app for **AnasDataSub**, a data and airtime (VTU) platform. It is built with React Native and Expo, and talks to the same Django REST API as the website, so accounts, wallets and transactions are shared between both.

> Part of the `vtu-fresh` monorepo: `backend/` (Django REST API), `frontend/` (React website) and `mobile/` (this app).

## Features

- **Onboarding**: a three-slide intro shown once on first launch, before login or registration
- **Accounts**: register with full name, email, phone number, password and a 4-digit transaction PIN; log in with email or phone number plus password; forgot password with an emailed 6-digit code; change password; change transaction PIN
- **Home dashboard**: wallet balance (show/hide and refresh), quick actions, services grid, announcements and recent transactions
- **Buy airtime**: network picker, amount presets, contact picker, PIN confirmation
- **Buy data**: network, plan type and plan list loaded from the API, contact picker, PIN confirmation
- **Fund wallet**: bank transfer to a temporary account, with a copy button, an expiry countdown and automatic status checking until the wallet is credited
- **Transaction history**: paginated list with Successful, Pending, Failed and Refunded states
- **Receipts**: tap any transaction to open a receipt, and share it as an image (WhatsApp and others)
- **Profile**: balance, change password, change PIN, customer care on WhatsApp, dark mode switch, logout
- **Light and dark mode**: manual toggle, remembered between launches
- **Stay signed in**: the session is kept in secure storage, so users go straight to Home on later launches

Services such as Electricity, Cable TV and Exams are shown as "Soon" and are not clickable yet.

## Tech stack

- [Expo](https://expo.dev) (React Native) with [Expo Router](https://docs.expo.dev/router/introduction/) for file-based navigation and typed routes
- TypeScript
- `expo-secure-store` for tokens, `expo-contacts` for the contact picker, `expo-clipboard`, `expo-sharing` and `react-native-view-shot` for receipts
- `@expo/vector-icons` (Ionicons)
- A small custom theme context for light and dark mode, with no UI library

## Project structure

```
mobile/
├── app.json                  App name, package ID, icon, plugins and permissions
├── eas.json                  EAS Build profiles
├── assets/images/            App icon (icon.png)
└── src/
    ├── app/                  Screens (Expo Router)
    │   ├── _layout.tsx       Root stack and theme provider
    │   ├── index.tsx         Startup: decides between onboarding, login and home
    │   ├── onboarding.tsx
    │   ├── login.tsx
    │   ├── register.tsx
    │   ├── forgot-password.tsx
    │   ├── airtime.tsx
    │   ├── data.tsx
    │   ├── fund.tsx
    │   ├── history.tsx
    │   ├── receipt.tsx
    │   ├── change-password.tsx
    │   ├── change-pin.tsx
    │   └── (tabs)/           Bottom tabs: home, wallet, profile
    ├── api/client.ts         apiGet / apiPost helpers
    ├── components/           NetworkPicker, PinSheet, ContactPicker, PasswordInput,
    │                         TransactionRow, RecentTransactions, AnnouncementBanner
    ├── constants/            config.ts (API URL, app name, support number) and theme.ts
    ├── context/              ThemeContext.tsx
    └── utils/storage.ts      Secure storage wrapper
```

Only files in `src/app/` become screens. Helpers, components and constants live outside it on purpose.

## Getting started

**Requirements:** Node.js (LTS), and the Expo Go app on an Android phone for development.

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi network.

After adding a new screen file, restart with a clean cache so the route is registered:

```bash
npx expo start -c
```

## Configuration

Edit `src/constants/config.ts`:

| Constant | Purpose |
| --- | --- |
| `API_BASE_URL` | Base URL of the Django backend |
| `APP_NAME` | Name shown at the top of shared receipts |
| `CUSTOMER_CARE_WHATSAPP` | WhatsApp number (digits only, with country code) used by the Customer care link |

The app contains no secret keys. Payment provider keys and VTU provider keys stay on the backend.

## API endpoints used

| Area | Endpoint |
| --- | --- |
| Accounts | `POST /api/accounts/register/`, `POST /api/accounts/login/` (body: `identifier`, `password`), `GET /api/accounts/profile/` |
| Password | `POST /api/accounts/forgot-password/`, `POST /api/accounts/forgot-password/confirm/`, `POST /api/accounts/change-password/` |
| PIN | `POST /api/accounts/change-pin/` |
| Wallet | `GET /api/wallet/transactions/?page=` |
| Airtime | `POST /api/wallet/airtime/purchase/` |
| Data | `GET /api/wallet/data/plan-types/?network=`, `GET /api/wallet/data/plans/?network=&plan_type=`, `POST /api/wallet/data/purchase/` |
| Funding | `POST /api/funding/initiate/`, `GET /api/funding/{reference}/` |
| Announcements | `GET /api/announcements/` |

Authenticated requests send `Authorization: Bearer <access token>`. The backend free tier can sleep, so the first request after a quiet period may take up to a minute.

### Registration
<p align="center"><img src="registration-page.png" width="390"/></p>

### Login
<p align="center"><img src="login-page.png" width="390"/></p>

### Home Page
<p align="center"><img src="home-page.png" width="390"/></p>

### Buy Airtime
<p align="center"><img src="buy-airtime-page.png" width="390"/></p>

### Buy Airtime
<p align="center"><img src="confrim-purchase-page.png" width="390"/></p>


### Transaction History
<p align="center"><img src="trsansaction.png" width="390"/></p>




## Security notes

- Access and refresh tokens are stored with `expo-secure-store`, not plain storage.
- Every airtime and data purchase asks for the 4-digit transaction PIN, which is checked by the backend.
- A 401 response signs the user out. Network or server errors do not.
- A purchase that fails with a network or server error is reported as "unconfirmed, check History" instead of inviting a blind retry, because it may have gone through.
- Shared receipts show only that transaction's details and never the wallet balance.
- API responses must never include provider costs or raw provider replies. Anything the API returns can be read from the app's network traffic.

## Building an APK

Builds run on Expo's servers through [EAS Build](https://docs.expo.dev/build/introduction/).

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

The `preview` profile produces an installable `.apk`. When the build finishes, open the link on an Android phone and install it. Free-plan builds are queued and limited each month, so batch changes into one build.

- App name: `AnasDataSub`
- Android package ID: `ng.com.anasdatasub` (permanent once published)
- Use the `production` profile for a Play Store bundle (`.aab`). EAS manages the signing key, so download a backup copy of it before publishing.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| "Unmatched route" after adding a screen | Stop the server and run `npx expo start -c`, then fully close and reopen Expo Go |
| Red type error on `router.push("/new-screen")` | Same cause: restart the dev server so route types regenerate, then run "TypeScript: Restart TS Server" in VS Code |
| Icons blank in Expo Go | The phone could not download the icon font from the dev server. Check both devices are on the same Wi-Fi, clear Expo Go's cache, and restart. The installed APK bundles the fonts, so it does not happen there |
| Contact picker shows nothing in Expo Go | Check the Contacts permission for Expo Go in phone settings. The built app asks for it automatically |
| Preview the onboarding on a phone that is already logged in | Set `FORCE_ONBOARDING = true` in `src/app/index.tsx`, then set it back to `false` |

## Known limitations and roadmap

- Push notifications are not in the mobile app yet (the website has web push)
- Forgot transaction PIN is not built yet
- Plan names on receipts need the backend to return a `description` field on transactions. Until then receipts show "Data" or "Airtime"
- There is no refresh-token flow yet: when the access token expires, the user is signed out and logs in again
- Electricity, Cable TV, Exams, Betting, Swap Airtime and Data Card are placeholders
- Offline mode and biometric unlock are not implemented

## Author

**Huzaifa Sa'ad** ([@Houzsaad](https://github.com/Houzsaad))
