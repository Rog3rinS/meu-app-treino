/**
 * PRO Service - Integrated with RevenueCat
 *
 * Manages PRO status using RevenueCat as the primary source
 * Falls back to AsyncStorage for offline/dev mode
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import {
  checkProEntitlement,
  configureRevenueCat,
  getSubscriptionStatus,
  type SubscriptionStatus,
} from './revenuecat';

const STORAGE_KEY_IS_PRO = '@gymbro:isPro';
const STORAGE_KEY_PRO_EXPIRY = '@gymbro:proExpiry';

let hydrated = false;
let isPro = false;
let proExpiryDate: Date | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const l of Array.from(listeners)) l();
}

function isProExpired(): boolean {
  if (!proExpiryDate) return false;
  return new Date() > proExpiryDate;
}

async function hydrateOnce() {
  if (hydrated) return;
  hydrated = true;

  // First, load from local storage (fast)
  try {
    const v = await AsyncStorage.getItem(STORAGE_KEY_IS_PRO);
    const expiryStr = await AsyncStorage.getItem(STORAGE_KEY_PRO_EXPIRY);

    isPro = v === '1' || v === 'true';

    if (expiryStr) {
      proExpiryDate = new Date(expiryStr);
    }

    // Check if PRO expired
    if (isPro && isProExpired()) {
      console.log('[pro] Subscription expired, clearing PRO status');
      await clearProStatus();
    }
  } catch {
    // ignore
  } finally {
    notify();
  }

  // Then, sync with RevenueCat (async)
  syncWithRevenueCat().catch((error) => {
    console.log('[pro] RevenueCat sync failed (may be in dev mode):', error);
  });
}

async function syncWithRevenueCat() {
  try {
    const configured = await configureRevenueCat();
    if (!configured) {
      console.log('[pro] RevenueCat not configured, using local state');
      return;
    }

    const hasPro = await checkProEntitlement();

    // Update local state based on RevenueCat
    if (hasPro !== isPro) {
      await setIsPro(hasPro);
    }
  } catch (error) {
    console.log('[pro] Could not sync with RevenueCat:', error);
  }
}

async function clearProStatus() {
  isPro = false;
  proExpiryDate = null;

  try {
    await AsyncStorage.multiRemove([STORAGE_KEY_IS_PRO, STORAGE_KEY_PRO_EXPIRY]);
  } catch (e) {
    console.error('[pro] Failed to clear PRO status', e);
  }

  notify();
}

export function getIsProSnapshot() {
  // Always check expiration on read
  if (isPro && isProExpired()) {
    // Fire-and-forget cleanup
    clearProStatus().catch(() => {});
    return false;
  }
  return isPro;
}

export function subscribeIsPro(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useIsPro() {
  if (!hydrated) {
    // fire-and-forget
    hydrateOnce();
  }

  return useSyncExternalStore(subscribeIsPro, getIsProSnapshot, getIsProSnapshot);
}

export async function setIsPro(next: boolean, expiryDate?: Date) {
  isPro = next;
  proExpiryDate = expiryDate ?? null;
  notify();

  try {
    await AsyncStorage.setItem(STORAGE_KEY_IS_PRO, next ? '1' : '0');

    if (expiryDate) {
      await AsyncStorage.setItem(STORAGE_KEY_PRO_EXPIRY, expiryDate.toISOString());
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY_PRO_EXPIRY);
    }
  } catch (e) {
    // keep optimistic state; persistence best-effort
    console.error('[pro] persist failed', e);
  }
}

export async function toggleIsPro() {
  await setIsPro(!isPro);
}

// =============================================================================
// NEW: RevenueCat Integration Functions
// =============================================================================

/**
 * Get detailed subscription status from RevenueCat
 */
export async function getProSubscriptionStatus(): Promise<SubscriptionStatus | null> {
  try {
    const configured = await configureRevenueCat();
    if (!configured) {
      return null;
    }
    return await getSubscriptionStatus();
  } catch {
    return null;
  }
}

/**
 * Refresh PRO status from RevenueCat
 */
export async function refreshProStatus(): Promise<boolean> {
  try {
    await syncWithRevenueCat();
    return isPro;
  } catch {
    return isPro;
  }
}

/**
 * Manually trigger PRO status sync (useful after purchase)
 */
export async function syncProStatus(): Promise<void> {
  await syncWithRevenueCat();
}
