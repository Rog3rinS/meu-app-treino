/* eslint-disable @typescript-eslint/no-require-imports */

import { Platform } from 'react-native';
import type { CustomerInfo, PurchasesPackage } from 'react-native-purchases';

import { getSupabaseSessionSafe } from './supabase';

function getApiKeyForPlatform(): string | null {
  // Use explicit env vars per platform to avoid confusion.
  // These are safe as EXPO_PUBLIC_*.
  const android = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID;
  const ios = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS;

  if (Platform.OS === 'android') return android ?? null;
  if (Platform.OS === 'ios') return ios ?? null;

  // Web/other: just return whatever is present.
  return android ?? ios ?? null;
}

function getPurchases(): any | null {
  try {
    // Avoid hard crash when running in Expo Go / missing native module.
    // Type-only imports keep TS happy without forcing a runtime require.
    const mod = require('react-native-purchases');
    return mod?.default ?? mod;
  } catch {
    return null;
  }
}

let configured = false;

export async function configurePurchases(): Promise<boolean> {
  if (configured) return true;

  const Purchases = getPurchases();
  if (!Purchases) return false;

  const apiKey = getApiKeyForPlatform();
  if (!apiKey) return false;

  let userId: string | null = null;
  try {
    const session = await getSupabaseSessionSafe();
    userId = session?.user?.id ?? null;
  } catch {
    // Supabase may not be configured in some environments; allow anonymous purchases.
    userId = null;
  }

  try {
    Purchases.setLogLevel(__DEV__ ? Purchases.LOG_LEVEL.DEBUG : Purchases.LOG_LEVEL.INFO);
    Purchases.configure({ apiKey, appUserID: userId ?? undefined });
  } catch {
    return false;
  }

  if (userId) {
    try {
      await Purchases.setAttributes({ supabase_user_id: userId });
    } catch {
      // ignore
    }
  }

  configured = true;
  return true;
}

export async function getProOfferingPackage(): Promise<PurchasesPackage | null> {
  const ok = await configurePurchases();
  if (!ok) return null;

  const Purchases = getPurchases();
  if (!Purchases) return null;

  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  if (!current) return null;

  // Prefer monthly package, else take first available.
  return current.monthly ?? current.availablePackages?.[0] ?? null;
}

export async function purchasePro(): Promise<CustomerInfo | null> {
  const pkg = await getProOfferingPackage();
  if (!pkg) return null;

  const Purchases = getPurchases();
  if (!Purchases) return null;

  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return customerInfo;
}

export async function restorePurchases(): Promise<CustomerInfo | null> {
  const ok = await configurePurchases();
  if (!ok) return null;

  const Purchases = getPurchases();
  if (!Purchases) return null;

  return Purchases.restorePurchases();
}

export function isCustomerInfoPro(customerInfo: CustomerInfo | null | undefined): boolean {
  if (!customerInfo) return false;

  // Recommended: use an entitlement id like "pro" in RevenueCat.
  const entitlement = customerInfo.entitlements?.active?.pro;
  if (entitlement) return true;

  // Fallback: any active subscription.
  return Object.keys(customerInfo.activeSubscriptions ?? {}).length > 0;
}
