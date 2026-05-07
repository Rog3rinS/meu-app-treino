# RevenueCat setup (Android + Supabase)

This repo already contains:

- Client-side purchase wiring: [app/pro/index.tsx](../app/pro/index.tsx) + [src/services/purchases.ts](../src/services/purchases.ts)
- Server-side webhook to sync PRO to Supabase: [supabase/functions/revenuecat-webhook/index.ts](../supabase/supabase/functions/revenuecat-webhook/index.ts)

To complete the setup, configure Google Play + RevenueCat + Supabase secrets.

## 1) Google Play Console

1. Create the app in Play Console using the package name:
   - `com.neverdrop.app`
2. Create your product:
   - Subscription (recommended) OR one-time purchase (lifetime).
3. Activate the product and add license testers.
4. Use an Internal testing track for early testing.

Important: Billing tests must run on an installed build from Google Play (internal/closed testing), not Expo Go.

## 2) RevenueCat dashboard

1. Create an Android app and connect it to Google Play.
2. Create an entitlement with id:
   - `pro`
     The app checks `customerInfo.entitlements.active.pro`.
3. Create an offering (e.g. `default`) and add your package(s).
   - The app currently prefers `monthly`, otherwise it picks the first available package.
4. Configure **Subscriber attributes**:
   - Attribute name: `supabase_user_id`
   - The app sets it from the current Supabase session user id.

## 3) Supabase secrets for webhook

The webhook function expects these secrets:

- `REVENUECAT_WEBHOOK_TOKEN` (Bearer token)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Set them using Supabase CLI (or Supabase dashboard):

- `supabase functions secrets set REVENUECAT_WEBHOOK_TOKEN=...`
- `supabase functions secrets set SUPABASE_URL=...`
- `supabase functions secrets set SUPABASE_SERVICE_ROLE_KEY=...`

Then deploy:

- `supabase functions deploy revenuecat-webhook`

## 4) RevenueCat webhook

In RevenueCat → Webhooks:

- URL: your deployed Supabase Function URL for `revenuecat-webhook`
- Authorization header:
  - `Bearer <REVENUECAT_WEBHOOK_TOKEN>`

Events:

- Ensure purchase/renewal/cancellation/expiration events are enabled.

## 5) App env vars

Set these on EAS (or `.env` locally):

- `EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=goog_...`
- (Optional) `EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=appl_...`

## 6) End-to-end test checklist

1. Build an internal build (`eas build --profile preview`) and install on device.
2. Sign in.
3. Open PRO hub → purchase.
4. Confirm in Supabase `profiles.is_pro` became `true`.
5. Reinstall app → sign in → use “Restaurar compra”.

## Notes

- If Supabase env vars are missing, the app can still attempt purchases, but the webhook cannot map the purchase to a user unless `supabase_user_id` is set.
- For best UX, require login before purchasing.
