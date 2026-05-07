/**
 * useRevenueCat - Custom hook for RevenueCat functionality
 *
 * Provides easy access to RevenueCat features throughout the app
 */

import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  checkProEntitlement,
  configureRevenueCat,
  getAvailablePackages,
  getSubscriptionStatus,
  isCodeRedemptionAvailable,
  presentCustomerCenter,
  purchaseDefaultPackage,
  purchaseProduct,
  PRODUCT_IDS,
  restorePurchases,
  type PurchaseResult,
  type PurchasesPackage,
  type RestoreResult,
} from '../services/revenuecat';

// Local type for subscription status
type SubscriptionStatus = {
  isPro: boolean;
  isActive: boolean;
  willRenew: boolean;
  expiresAt: Date | null;
  productIdentifier: string | null;
};

// =============================================================================
// HOOK: Use Pro Status
// =============================================================================

export function useIsPro() {
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadProStatus() {
      setLoading(true);
      try {
        await configureRevenueCat();
        const proStatus = await checkProEntitlement();
        if (mounted) {
          setIsPro(proStatus);
        }
      } catch (error) {
        console.error('[useIsPro] Failed to load PRO status:', error);
        if (mounted) {
          setIsPro(false);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadProStatus();

    // Refresh PRO status when app comes to foreground
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        loadProStatus();
      }
    });

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return { isPro, loading };
}

// =============================================================================
// HOOK: Use Subscription Status
// =============================================================================

export function useSubscriptionStatus() {
  const [status, setStatus] = useState<SubscriptionStatus>({
    isPro: false,
    isActive: false,
    willRenew: false,
    expiresAt: null,
    productIdentifier: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadStatus() {
      setLoading(true);
      try {
        await configureRevenueCat();
        const subStatus = await getSubscriptionStatus();
        if (mounted) {
          setStatus(subStatus);
        }
      } catch (error) {
        console.error('[useSubscriptionStatus] Failed to load status:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadStatus();

    // Refresh when app comes to foreground
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        loadStatus();
      }
    });

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  const refresh = async () => {
    const subStatus = await getSubscriptionStatus();
    setStatus(subStatus);
  };

  return { status, loading, refresh };
}

// =============================================================================
// HOOK: Use Offerings
// =============================================================================

export function useOfferings() {
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadOfferings() {
      setLoading(true);
      setError(null);
      try {
        await configureRevenueCat();
        const availablePackages = await getAvailablePackages();
        if (mounted) {
          setPackages(availablePackages);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load offerings';
        console.error('[useOfferings] Error:', err);
        if (mounted) {
          setError(errorMsg);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadOfferings();
  }, []);

  return { packages, loading, error };
}

// =============================================================================
// HOOK: Use RevenueCat Actions
// =============================================================================

/**
 * Hook for managing purchase actions
 */
export function useRevenueCatActions() {
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const purchaseDefault = async (): Promise<PurchaseResult> => {
    setPurchasing(true);
    try {
      const result = await purchaseDefaultPackage();
      return result;
    } finally {
      setPurchasing(false);
    }
  };

  const purchaseById = async (productId: string): Promise<PurchaseResult> => {
    setPurchasing(true);
    try {
      const result = await purchaseProduct(productId);
      return result;
    } finally {
      setPurchasing(false);
    }
  };

  const restore = async (): Promise<RestoreResult> => {
    setRestoring(true);
    try {
      const result = await restorePurchases();
      return result;
    } finally {
      setRestoring(false);
    }
  };

  const openCustomerCenter = async () => {
    await presentCustomerCenter();
  };

  return {
    purchasing,
    restoring,
    purchaseDefault,
    purchaseById,
    restore,
    openCustomerCenter,
    canOpenCustomerCenter: isCodeRedemptionAvailable(),
  };
}

// =============================================================================
// HOOK: Use RevenueCat (All-in-one)
// =============================================================================

/**
 * Comprehensive hook with all RevenueCat functionality
 */
export function useRevenueCat() {
  const proStatus = useIsPro();
  const subscriptionStatus = useSubscriptionStatus();
  const offerings = useOfferings();
  const actions = useRevenueCatActions();

  return {
    ...proStatus,
    ...subscriptionStatus,
    ...offerings,
    ...actions,
    productIds: PRODUCT_IDS,
  };
}
