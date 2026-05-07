# Release checklist (Play Store)

## 1) App identity

- Set a real Android package name.
  - Preferred: set `APP_ANDROID_PACKAGE` (and optionally `APP_IOS_BUNDLE_IDENTIFIER`) in EAS env.
  - These are consumed by `app.config.ts`.
- Increment `expo.version` and `expo.android.versionCode` for each release (or rely on EAS `autoIncrement`).

## 2) Env

## 2.1) RevenueCat

- If you plan to sell PRO via Google Play Billing, follow: [docs/revenuecat-setup.md](revenuecat-setup.md)

## 3) Legal

- Ensure Privacy Policy + Terms are accessible in-app and/or via URLs.
- If you use accounts, provide a Data Deletion policy in Play Console.

## 4) Build

- Install `eas-cli`: `npm i -g eas-cli`
- Login: `eas login`
- Configure: `eas build:configure`
- Build AAB: `eas build -p android --profile production`

## 5) QA

- Run locally:
  - `npm run format:check`
  - `npm run typecheck`
  - `npm test`
  - `npm run lint`
- Test on a real device + low-end emulator.
- Do a quick device perf check: [docs/performance-audit.md](performance-audit.md)
- Verify:
  - login/logout
  - offline usage
  - notifications permissions
  - PRO purchase/restore (if enabled)

## 6) Store listing

- Create screenshots + feature graphic.
- Write description (PT-BR + EN recommended).
