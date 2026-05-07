/**
 * AdBannerWithFallback
 *
 * Platform-specific ad strategy:
 * - iOS: Only shows PRO promotion (higher conversion, no AdMob needed)
 * - Android: Shows AdMob ads when online, PRO promo when offline
 * - PRO users: No ads at all
 *
 * Usage:
 * ```tsx
 * import { AdBannerWithFallback } from '@/src/components/AdBannerWithFallback';
 *
 * // In your screen:
 * <AdBannerWithFallback />
 * ```
 */

import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  AdEventType,
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  TestIds,
} from 'react-native-google-mobile-ads';

import { useI18n } from '../i18n';
import { useNetworkStatus } from '../services/network';
import { useIsPro } from '../services/pro';
import { useTheme } from '../theme';

// =============================================================================
// AdMob Configuration
// =============================================================================

// Test Ad Unit IDs (use these in development)
const TEST_BANNER_ID = TestIds.BANNER;
const TEST_INTERSTITIAL_ID = TestIds.INTERSTITIAL;

// Production Ad Unit IDs from environment variables
const PROD_BANNER_ID_ANDROID = process.env.EXPO_PUBLIC_ADMOB_BANNER_ID || '';
const PROD_INTERSTITIAL_ID_ANDROID = process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID || '';

// Get the appropriate ad unit ID based on environment
const getAdUnitId = (type: 'banner' | 'interstitial') => {
  // Always use test IDs in development
  if (__DEV__) {
    return type === 'banner' ? TEST_BANNER_ID : TEST_INTERSTITIAL_ID;
  }

  // In production, use real IDs if available, otherwise fall back to test IDs
  if (type === 'banner') {
    return PROD_BANNER_ID_ANDROID || TEST_BANNER_ID;
  }
  return PROD_INTERSTITIAL_ID_ANDROID || TEST_INTERSTITIAL_ID;
};

// =============================================================================
// Component Props
// =============================================================================

type AdBannerProps = {
  /** Where the banner is being shown (for analytics) */
  placement?: 'home' | 'history' | 'session' | 'other';
  /** Custom style for the container */
  style?: object;
  /** Force show PRO promo instead of ad (useful for testing) */
  forcePromo?: boolean;
};

// =============================================================================
// PRO Promotion Banner Component
// =============================================================================

function ProPromoBanner({
  style,
  variant = 'default',
  onPress,
}: {
  style?: object;
  variant?: 'default' | 'offline' | 'compact';
  onPress: () => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const colors = theme.colors;

  const isOffline = variant === 'offline';
  const isCompact = variant === 'compact';

  if (isCompact) {
    return (
      <TouchableOpacity
        style={[
          styles.compactPromo,
          { backgroundColor: theme.accent.color + '10', borderColor: theme.accent.color + '25' },
          style,
        ]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={[styles.compactText, { color: colors.text }]}>
          ⭐ {t('ads.removeAds.title') || 'Remova anúncios com PRO'}
        </Text>
        <MaterialIcons name="chevron-right" size={18} color={theme.accent.color} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.promoContainer,
        {
          backgroundColor: isOffline ? theme.accent.color + '15' : colors.card,
          borderColor: isOffline ? theme.accent.color + '30' : colors.border,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.accent.color + '20' }]}>
        <MaterialIcons
          name={isOffline ? 'offline-bolt' : 'star'}
          size={24}
          color={theme.accent.color}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.promoTitle, { color: colors.text }]}>
          {isOffline
            ? t('ads.offlinePromo.title') || 'Treine offline sem anúncios!'
            : t('ads.removeAds.title') || 'Remova anúncios com PRO'}
        </Text>
        <Text style={[styles.promoSubtitle, { color: colors.textSecondary }]}>
          {isOffline
            ? t('ads.offlinePromo.subtitle') || 'Vá PRO: backup na nuvem + recursos exclusivos'
            : t('ads.removeAds.subtitle') || '+ Shape Timeline, 1RM, temas exclusivos'}
        </Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={theme.accent.color} />
    </TouchableOpacity>
  );
}

// =============================================================================
// Main Component
// =============================================================================

export function AdBannerWithFallback({ placement = 'other', style, forcePromo }: AdBannerProps) {
  const isConnected = useNetworkStatus();
  const isPro = useIsPro();
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [adLoaded, setAdLoaded] = useState(false);
  const [adError, setAdError] = useState(false);

  const goToPro = useCallback(() => {
    router.push('/pro');
  }, [router]);

  // PRO users don't see any ads
  if (isPro) {
    return null;
  }

  // ==========================================================================
  // iOS Strategy: Always show PRO promo (higher conversion)
  // ==========================================================================
  if (Platform.OS === 'ios') {
    return <ProPromoBanner style={style} onPress={goToPro} />;
  }

  // ==========================================================================
  // Android Strategy: AdMob when online, PRO promo when offline
  // ==========================================================================

  // Force promo mode (for testing)
  if (forcePromo) {
    return <ProPromoBanner style={style} onPress={goToPro} />;
  }

  // Offline: Show PRO promotion
  if (isConnected === false) {
    return <ProPromoBanner style={style} variant="offline" onPress={goToPro} />;
  }

  // Ad failed to load: Show PRO promotion as fallback
  if (adError) {
    return <ProPromoBanner style={style} onPress={goToPro} />;
  }

  // ==========================================================================
  // Online: Show AdMob Banner
  // ==========================================================================

  return (
    <View style={[styles.adContainer, style]}>
      <BannerAd
        unitId={getAdUnitId('banner')}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
          keywords: ['fitness', 'workout', 'gym', 'exercise'],
        }}
        onAdLoaded={() => {
          setAdLoaded(true);
          setAdError(false);
        }}
        onAdFailedToLoad={(error) => {
          console.log('[AdMob] Banner failed:', error);
          setAdError(true);
        }}
      />
    </View>
  );
}

// =============================================================================
// Interstitial Ad Helper
// =============================================================================

/**
 * Show an interstitial ad (for use after completing a workout, etc.)
 * Only shows on Android (iOS uses PRO-only strategy)
 *
 * Usage:
 * ```tsx
 * import { showInterstitialAd } from '@/src/components/AdBannerWithFallback';
 *
 * // After finishing a workout:
 * const adShown = await showInterstitialAd();
 * if (!adShown) {
 *   // Ad didn't show (PRO user, iOS, offline, or error)
 * }
 * ```
 */
export async function showInterstitialAd(): Promise<boolean> {
  // Don't show on iOS (PRO-only strategy)
  if (Platform.OS === 'ios') {
    return false;
  }

  try {
    const interstitial = InterstitialAd.createForAdRequest(getAdUnitId('interstitial'), {
      requestNonPersonalizedAdsOnly: true,
      keywords: ['fitness', 'workout', 'gym'],
    });

    return new Promise((resolve) => {
      let resolved = false;

      const onLoad = () => {
        if (!resolved) {
          interstitial.show();
        }
      };

      const onClose = () => {
        if (!resolved) {
          resolved = true;
          resolve(true);
        }
      };

      const onError = () => {
        if (!resolved) {
          resolved = true;
          resolve(false);
        }
      };

      interstitial.addAdEventListener(AdEventType.LOADED, onLoad);
      interstitial.addAdEventListener(AdEventType.CLOSED, onClose);
      interstitial.addAdEventListener(AdEventType.ERROR, onError);

      interstitial.load();

      // Timeout after 5 seconds
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve(false);
        }
      }, 5000);
    });
  } catch (error) {
    console.log('[AdMob] Interstitial error:', error);
    return false;
  }
}

// =============================================================================
// Styles
// =============================================================================

const styles = StyleSheet.create({
  adContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  promoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  compactPromo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  compactText: {
    fontSize: 12,
    fontWeight: '500',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  promoSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
