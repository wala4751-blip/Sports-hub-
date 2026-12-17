# SPORTS HUB — Stage 6

This stage adds an installable Progressive Web App (PWA) shell, a home-screen icon,
offline caching for the app shell, league standings, fixtures, live score loading,
manual match/news posting, and a Node/SQLite backend.

## Run on a computer

1. Install Node.js 18 or newer.
2. Extract this ZIP.
3. Open a terminal in the extracted folder and run `npm install`.
4. Copy `.env.example` to `.env` and set your provider key and admin token.
5. Run `npm start`, then open `http://localhost:3000`.

The football API key belongs only in the server `.env` file. Never paste it into
public HTML, a screenshot, Facebook, or a public chat.

## Install on Android

For testing, open the deployed HTTPS website in Chrome. Use Chrome's menu and
choose **Install app** or **Add to Home screen** when offered. This creates a
home-screen app experience; it is not yet a Play Store APK.

## Public hosting and admin safety

- Use a host that supports Node.js and persistent storage for SQLite.
- Configure `API_FOOTBALL_KEY` and a strong `ADMIN_WRITE_TOKEN` as server
  environment variables in the hosting dashboard.
- Keep the admin token private. This starter dashboard reads it from browser
  local storage under the key `sportsHubAdminToken`; set it from the browser
  developer console only on a trusted device, or replace this with a proper
  authenticated admin login before public launch.
- Do not enable public no-password write access. The server only permits
  no-token writes from localhost; public writes require the token.
- Use HTTPS. Confirm your host provides persistent disk/database storage.

## Important limitations

This is a working starter project, not a deployed public service and not a
signed Android APK. Automatic scores and standings require a valid API-Sports
subscription/key and are subject to that provider's coverage and plan limits.
The live scores button loads provider data when tapped; configure scheduled
server-side refresh separately if you need background updates.

## Next step

Deploy the Node server and test the HTTPS website on your Android phone. Once
the hosted site works, it can be wrapped into a native Android project with
Capacitor and built as an APK/AAB using Android Studio.
