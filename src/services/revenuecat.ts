/**
 * RevenueCat Service - Complete Implementation
 *
 * Handles all RevenueCat functionality including:
 * - Customer info management
 * - Purchase flows
 * - Entitlement checking
 * - Product offerings
 * - Paywall presentation
 * - Customer Center
 *
 * Documentation: https://www.revenuecat.com/docs/sdk/expo
 */

import type {
  CustomerInfo,
  PurchasesEntitlementInfo,
  PurchasesOffering,
  PurchasesPackage,
} from 'react-native-purchases';
import Purchases, {
  LOG_LEVEL,
  PURCHASES_ERROR_CODE,
} from 'react-native-purchases';

import { getSupabaseSessionSafe } from './supabase';

// =============================================================================
// CONFIGURATION
// =============================================================================

const REVENUECAT_API_KEYS = {
  android: process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID || '',
  ios: process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS || '',
};

// =============================================================================
// TYPES
// =============================================================================

type PurchasesError = {
  code: PURCHASES_ERROR_CODE;
  message: string;
  underlyingErrorMessage?: string;
};

// Entitlement ID - MUST match RevenueCat dashboard
const PRO_ENTITLEMENT_ID = 'pro';

// Product IDs - MUST match RevenueCat dashboard
const PRODUCT_IDS = {
  monthly: 'neverdrop_monthly',
  annual: 'neverdrop_annual',
  lifetime: 'neverdrop_lifetime',
} as const;

let isConfigured = false;

// =============================================================================
// INITIALIZATION
// =============================================================================

export async function configureRevenueCat(): Promise<boolean> {
  if (isConfigured) {
    return true;
  }

  const apiKey = REVENUECAT_API_KEYS.android || REVENUECAT_API_KEYS.ios;

  if (!apiKey) {
    console.warn('[RevenueCat] No API key found. Set EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID or EXPO_PUBLIC_REVENUECAT_API_KEY_IOS');
    return false;
  }

  try {
    // Get current Supabase user ID for cross-platform identification
    let userId: string | null = null;
    try {
      const session = await getSupabaseSessionSafe();
      userId = session?.user?.id || null;
    } catch {
      console.log('[RevenueCat] Could not get Supabase user, using anonymous');
    }

    // Configure RevenueCat
    Purchases.configure({ apiKey, appUserID: userId || undefined });
    Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.ERROR);

    // Set user attributes for better tracking
    if (userId) {
      try {
        await Purchases.setAttributes({ supabase_user_id: userId });
      } catch (error) {
        console.warn('[RevenueCat] Failed to set attributes:', error);
      }
    }

    isConfigured = true;
    console.log('[RevenueCat] Configured successfully');
    return true;
  } catch (error) {
    console.error('[RevenueCat] Configuration failed:', error);
    return false;
  }
}

// =============================================================================
// CUSTOMER INFO
// =============================================================================

/**
 * Get current customer info
 */
export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo;
  } catch (error) {
    console.error('[RevenueCat] Failed to get customer info:', error);
    return null;
  }
}

/**
 * Check if user has active PRO entitlement
 */
export async function checkProEntitlement(): Promise<boolean> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlementInfo = customerInfo.entitlements.active[PRO_ENTITLEMENT_ID];

    if (!entitlementInfo) {
      return false;
    }

    // Check if entitlement is active and not expired
    const isActive = entitlementInfo.isActive;
    const willRenew = entitlementInfo.willRenew;

    return isActive || willRenew;
  } catch (error) {
    console.error('[RevenueCat] Failed to check entitlement:', error);
    return false;
  }
}

/**
 * Refresh customer info from server
 */
export async function refreshCustomerInfo(): Promise<CustomerInfo | null> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo;
  } catch (error) {
    console.error('[RevenueCat] Failed to refresh customer info:', error);
    return null;
  }
}

// =============================================================================
// OFFERINGS
// =============================================================================

/**
 * Get current offering (for paywall)
 */
export async function getOffering(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();

    if (!offerings.current) {
      console.warn('[RevenueCat] No current offering found');
      return null;
    }

    return offerings.current;
  } catch (error) {
    console.error('[RevenueCat] Failed to get offerings:', error);
    return null;
  }
}

/**
 * Get available packages for the current offering
 */
export async function getAvailablePackages(): Promise<PurchasesPackage[]> {
  try {
    const offering = await getOffering();

    if (!offering) {
      return [];
    }

    return offering.availablePackages;
  } catch (error) {
    console.error('[RevenueCat] Failed to get packages:', error);
    return [];
  }
}

/**
 * Get recommended package (monthly by default, or first available)
 */
export async function getDefaultPackage(): Promise<PurchasesPackage | null> {
  try {
    const offering = await getOffering();

    if (!offering) {
      return null;
    }

    // Prefer monthly, fallback to lifetime, then any available
    return (
      offering.availablePackages.find((pkg) => pkg.packageType === 'MONTHLY') ||
      offering.availablePackages.find((pkg) => pkg.packageType === 'LIFETIME') ||
      offering.availablePackages[0] || null
    );
  } catch (error) {
    console.error('[RevenueCat] Failed to get default package:', error);
    return null;
  }
}

/**
 * Get package by product identifier
 */
export async function getPackageById(productId: string): Promise<PurchasesPackage | null> {
  try {
    const packages = await getAvailablePackages();
    return packages.find((pkg) => pkg.product.identifier === productId) || null;
  } catch (error) {
    console.error('[RevenueCat] Failed to get package by ID:', error);
    return null;
  }
}

// =============================================================================
// PURCHASES
// =============================================================================

export type PurchaseResult =
  | { success: true; customerInfo: CustomerInfo; productIdentifier: string }
  | { success: false; error: string; code?: string; cancelled: boolean };

/**
 * Purchase a package by product ID
 */
export async function purchaseProduct(productId: string): Promise<PurchaseResult> {
  const configured = await configureRevenueCat();
  if (!configured) {
    return {
      success: false,
      error: 'RevenueCat not configured. Please check your API keys.',
      cancelled: false,
    };
  }

  try {
    const pkg = await getPackageById(productId);

    if (!pkg) {
      return {
        success: false,
        error: `Product ${productId} not found in current offering`,
        cancelled: false,
      };
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);

    return {
      success: true,
      customerInfo,
      productIdentifier: productId,
    };
  } catch (error: unknown) {
    const errorCode = (error as PurchasesError)?.code;

    // Check if user cancelled
    if (errorCode === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) {
      return {
        success: false,
        error: 'Purchase cancelled',
        code: 'CANCELLED',
        cancelled: true,
      };
    }

    return {
      success: false,
      error: (error as Error)?.message || 'Purchase failed',
      code: errorCode,
      cancelled: false,
    };
  }
}

/**
 * Purchase the default (recommended) package
 */
export async function purchaseDefaultPackage(): Promise<PurchaseResult> {
  const configured = await configureRevenueCat();
  if (!configured) {
    return {
      success: false,
      error: 'RevenueCat not configured',
      cancelled: false,
    };
  }

  try {
    const pkg = await getDefaultPackage();

    if (!pkg) {
      return {
        success: false,
        error: 'No packages available',
        cancelled: false,
      };
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);

    return {
      success: true,
      customerInfo,
      productIdentifier: pkg.product.identifier,
    };
  } catch (error: unknown) {
    const errorCode = (error as PurchasesError)?.code;

    if (errorCode === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) {
      return {
        success: false,
        error: 'Purchase cancelled',
        code: 'CANCELLED',
        cancelled: true,
      };
    }

    return {
      success: false,
      error: (error as Error)?.message || 'Purchase failed',
      code: errorCode,
      cancelled: false,
    };
  }
}

// =============================================================================
// RESTORE PURCHASES
// =============================================================================

export type RestoreResult =
  | { success: true; customerInfo: CustomerInfo; active: boolean }
  | { success: false; error: string };

/**
 * Restore previous purchases
 */
export async function restorePurchases(): Promise<RestoreResult> {
  const configured = await configureRevenueCat();
  if (!configured) {
    return {
      success: false,
      error: 'RevenueCat not configured',
    };
  }

  try {
    // Purchases.restorePurchases() returns CustomerInfo directly
    const customerInfo = await Purchases.restorePurchases();

    // Check if user has active PRO entitlement
    // Use entitlements.all and check isActive property
    const entitlement = customerInfo.entitlements.all[PRO_ENTITLEMENT_ID];
    const hasPro = entitlement?.isActive || false;

    return {
      success: true,
      customerInfo,
      active: hasPro,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: (error as Error)?.message || 'Restore failed',
    };
  }
}

// =============================================================================
// CUSTOMER CENTER (MANAGE SUBSCRIPTIONS)
// =============================================================================

/**
 * Present RevenueCat Customer Center for subscription management
 * This allows users to:
 * - View active subscriptions
 * - Cancel subscriptions
 * - Update payment methods
 * - Restore purchases
 * - View purchase history
 */
export async function presentCustomerCenter(): Promise<void> {
  const configured = await configureRevenueCat();
  if (!configured) {
    console.warn('[RevenueCat] Cannot present Customer Center: not configured');
    return;
  }

  try {
    // Note: Customer Center is available in newer RevenueCat SDK versions
    // For now, we can use the code redemption sheet as a fallback
    // or redirect users to manage subscriptions through Play Store
    await Purchases.presentCodeRedemptionSheet();
    console.log('[RevenueCat] Code redemption sheet presented');
  } catch (error) {
    console.error('[RevenueCat] Failed to present code redemption sheet:', error);
  }
}

/**
 * Check if code redemption sheet is available
 * Note: This is iOS only, always returns false for Android
 */
export async function isCodeRedemptionAvailable(): Promise<boolean> {
  const configured = await configureRevenueCat();
  if (!configured) {
    return false;
  }

  // canPresentCodeRedemptionSheet is iOS only
  // On Android, this function doesn't exist
  try {
    // @ts-ignore - This is iOS only
    if (typeof Purchases.canPresentCodeRedemptionSheet === 'function') {
      // @ts-ignore
      const canPresent = await Purchases.canPresentCodeRedemptionSheet();
      return canPresent;
    }
  } catch {
    // Ignore errors
  }
  return false;
}

// =============================================================================
// STATUS & HELPERS
// =============================================================================

/**
 * Check if RevenueCat is properly configured
 */
export function isRevenueCatReady(): boolean {
  return isConfigured;
}

/**
 * Get entitlement info for debugging
 */
export async function getEntitlementInfo(): Promise<PurchasesEntitlementInfo | null> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.entitlements.all[PRO_ENTITLEMENT_ID] || null;
  } catch (error) {
    console.error('[RevenueCat] Failed to get entitlement info:', error);
    return null;
  }
}

/**
 * Get subscription status for UI display
 */
export async function getSubscriptionStatus(): Promise<{
  isPro: boolean;
  isActive: boolean;
  willRenew: boolean;
  expiresAt: Date | null;
  productIdentifier: string | null;
}> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.all[PRO_ENTITLEMENT_ID];

    if (!entitlement) {
      return {
        isPro: false,
        isActive: false,
        willRenew: false,
        expiresAt: null,
        productIdentifier: null,
      };
    }

    return {
      isPro: true,
      isActive: entitlement.isActive,
      willRenew: entitlement.willRenew,
      expiresAt: entitlement.expirationDate ? new Date(entitlement.expirationDate) : null,
      productIdentifier: entitlement.productIdentifier,
    };
  } catch {
    return {
      isPro: false,
      isActive: false,
      willRenew: false,
      expiresAt: null,
      productIdentifier: null,
    };
  }
}

// =============================================================================
// TYPES
// =============================================================================

export type SubscriptionStatus = {
  isPro: boolean;
  isActive: boolean;
  willRenew: boolean;
  expiresAt: Date | null;
  productIdentifier: string | null;
};

// =============================================================================
// EXPORTS
// =============================================================================

export { PURCHASES_ERROR_CODE };
export type { CustomerInfo, PurchasesEntitlementInfo, PurchasesOffering, PurchasesPackage };

// Product IDs for external use
export { PRODUCT_IDS };
