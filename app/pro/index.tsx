import { MaterialIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { syncProStatus } from '../../src/services/pro';
import { getSupabaseClient } from '../../src/services/supabase';
import { useIsPro, useRevenueCat } from '../../src/hooks/useRevenueCat';
import { RADIUS, SPACING, useTheme } from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Fallback pricing (used only if RevenueCat fails to load)
const FALLBACK_PLANS = {
  monthly: { price: 'R$ 12,90', label: '/mês', discount: null },
  annual: {
    price: 'R$ 99,90',
    label: '/ano',
    originalPrice: 'R$ 154,80',
    discount: '35%',
    perMonth: 'R$ 8,33/mês',
  },
  lifetime: {
    price: 'R$ 199,90',
    label: 'vitalício',
    originalPrice: 'R$ 499,90',
    discount: '60%',
    perMonth: 'pague uma vez',
  },
};

type PlanType = 'monthly' | 'annual' | 'lifetime';

// Package interface from RevenueCat
interface PackageInfo {
  identifier: string;
  priceString: string;
  productIdentifier: string;
}

export default function ProHubScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const { t } = useI18n();
  const isPro = useIsPro();
  const isDark = theme.mode === 'dark';
  const accent = theme.accent.color;

  // RevenueCat hook - get packages with real pricing
  const { purchasing, restoring, purchaseById, restore, packages, loading: packagesLoading } = useRevenueCat();

  const [selectedPlan, setSelectedPlan] = useState<PlanType>('lifetime');

  // Extract pricing info from RevenueCat packages
  const getPricingInfo = useCallback((planType: PlanType): PackageInfo | null => {
    if (packages.length === 0) return null;

    const packageMap: Record<PlanType, string> = {
      monthly: 'MONTHLY',
      annual: 'ANNUAL',
      lifetime: 'LIFETIME',
    };

    const pkg = packages.find(p => p.packageType === packageMap[planType]);
    if (!pkg) return null;

    return {
      identifier: pkg.identifier,
      priceString: pkg.product.priceString,
      productIdentifier: pkg.product.identifier,
    };
  }, [packages]);

  // Get display price for a plan
  const getPlanPrice = useCallback((planType: PlanType): string => {
    const pricing = getPricingInfo(planType);
    if (pricing) return pricing.priceString;
    return FALLBACK_PLANS[planType].price;
  }, [getPricingInfo]);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const shimmerAnim = useRef(new Animated.Value(-1)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Card animations
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const card4Anim = useRef(new Animated.Value(0)).current;
  const card5Anim = useRef(new Animated.Value(0)).current;
  const card6Anim = useRef(new Animated.Value(0)).current;
  const heroScaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrada principal
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(heroScaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();

    // Cards staggered
    Animated.stagger(100, [
      Animated.spring(card1Anim, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      Animated.spring(card2Anim, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      Animated.spring(card3Anim, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      Animated.spring(card4Anim, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      Animated.spring(card5Anim, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
      Animated.spring(card6Anim, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }),
    ]).start();

    if (!isPro) {
      // Pulse no CTA
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.03,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();

      // Glow
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ).start();

      // Shimmer
      Animated.loop(
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 2500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro]);

  const onUpgradePress = async () => {
    if (purchasing) return;

    try {
      // Get the product ID for the selected plan
      const pricing = getPricingInfo(selectedPlan);
      const productId = pricing?.productIdentifier || `neverdrop_${selectedPlan}`;

      const result = await purchaseById(productId);

      if (!result.success) {
        if (result.cancelled) {
          showAppAlert({
            title: t('pro.purchase.cancelledTitle'),
            message: t('pro.purchase.cancelledMessage'),
            buttons: [{ text: t('common.ok') }],
          });
        } else {
          showAppAlert({
            title: t('pro.purchase.unavailableTitle'),
            message: result.error || t('pro.purchase.unavailableMessage'),
            buttons: [{ text: t('common.ok') }],
          });
        }
        return;
      }

      // Success - sync PRO status
      await syncProStatus();

      // Best-effort: persist PRO to Supabase profile so other devices enable sync.
      try {
        const { data } = await getSupabaseClient().auth.getSession();
        const userId = data.session?.user?.id;
        if (userId) {
          await getSupabaseClient().from('profiles').update({ is_pro: true }).eq('id', userId);
        }
      } catch {
        // ignore; local PRO still works
      }

      showAppAlert({
        title: t('pro.purchase.activatedTitle'),
        message: t('pro.purchase.activatedMessage'),
        buttons: [{ text: t('common.ok') }],
      });
    } finally {
      // Loading state managed by hook
    }
  };

  const onRestorePress = async () => {
    if (restoring) return;

    try {
      const result = await restore();

      if (!result.success) {
        showAppAlert({
          title: t('pro.restore.unavailableTitle'),
          message: result.error || t('pro.restore.unavailableMessage'),
          buttons: [{ text: t('common.ok') }],
        });
        return;
      }

      if (!result.active) {
        showAppAlert({
          title: t('pro.restore.nothingTitle'),
          message: t('pro.restore.nothingMessage'),
          buttons: [{ text: t('common.ok') }],
        });
        return;
      }

      // Success - sync PRO status
      await syncProStatus();

      // Best-effort: persist PRO to Supabase profile
      try {
        const { data } = await getSupabaseClient().auth.getSession();
        const userId = data.session?.user?.id;
        if (userId) {
          await getSupabaseClient().from('profiles').update({ is_pro: true }).eq('id', userId);
        }
      } catch {
        // ignore; local PRO still works
      }

      showAppAlert({
        title: t('pro.restore.successTitle'),
        message: t('pro.restore.successMessage'),
        buttons: [{ text: t('common.ok') }],
      });
    } finally {
      // Loading state managed by hook
    }
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 0.4],
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-SCREEN_WIDTH, SCREEN_WIDTH * 2],
  });

  const cardAnimations = [card1Anim, card2Anim, card3Anim, card4Anim, card5Anim, card6Anim];

  const features = [
    {
      icon: 'photo-camera',
      title: t('pro.feature.shapeTimeline'),
      description: t('pro.feature.shapeTimelineSubtitle'),
      gradient: ['#FF6B6B', '#FF8E53'],
    },
    {
      icon: 'cloud-sync',
      title: t('pro.feature.cloudBackup'),
      description: t('pro.feature.cloudBackupSubtitle'),
      gradient: ['#4facfe', '#00f2fe'],
    },
    {
      icon: 'whatshot',
      title: t('pro.feature.muscleHeatmap'),
      description: t('pro.feature.muscleHeatmapSubtitle'),
      gradient: ['#4ECDC4', '#2ECC71'],
    },
    {
      icon: 'show-chart',
      title: t('pro.feature.oneRm'),
      description: t('pro.feature.oneRmSubtitle'),
      gradient: ['#667eea', '#764ba2'],
    },
    {
      icon: 'share',
      title: t('pro.feature.shareCards'),
      description: t('pro.feature.shareCardsSubtitle'),
      gradient: ['#f093fb', '#f5576c'],
    },
    {
      icon: 'auto-awesome',
      title: t('pro.feature.appIcons'),
      description: t('pro.feature.appIconsSubtitle'),
      gradient: ['#4facfe', '#00f2fe'],
    },
  ];

  const routes = [
    '/pro/shape-timeline',
    '/settings/data',
    '/pro/muscle-heatmap',
    '/pro/one-rm',
    '/pro/share-cards',
    '/pro/app-icon',
  ];

  // Se já é PRO, mostra tela simplificada
  if (isPro) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={colors.background}
        />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={[
              styles.backBtn,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : colors.cardBg },
            ]}
          >
            <MaterialIcons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <View style={[styles.proBadgeHeader, { backgroundColor: accent }]}>
            <MaterialIcons name="workspace-premium" size={14} color="#000" />
            <Text style={styles.proBadgeHeaderText}>{t('pro.activeBadge')}</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={styles.proContent} showsVerticalScrollIndicator={false}>
          {/* Celebration */}
          <Animated.View
            style={[
              styles.proHeroSection,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={[styles.proIconCircle, { backgroundColor: accent + '20' }]}>
              <MaterialIcons name="workspace-premium" size={48} color={accent} />
            </View>
            <Text style={[styles.proTitle, { color: colors.text }]}>{t('pro.activeTitle')}</Text>
            <Text style={[styles.proSubtitle, { color: colors.textSecondary }]}>
              {t('pro.activeSubtitle')}
            </Text>
          </Animated.View>

          {/* Feature Cards */}
          <Text style={[styles.proSectionTitle, { color: colors.text }]}>{t('pro.yourTools')}</Text>
          {features.map((feature, index) => (
            <Animated.View
              key={index}
              style={{
                opacity: cardAnimations[index],
                transform: [
                  {
                    translateY: cardAnimations[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              }}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push(routes[index] as any)}
                style={[
                  styles.proFeatureCard,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : colors.cardBg },
                ]}
              >
                <LinearGradient colors={feature.gradient as any} style={styles.proFeatureIcon}>
                  <MaterialIcons name={feature.icon as any} size={22} color="#fff" />
                </LinearGradient>
                <View style={styles.proFeatureText}>
                  <Text style={[styles.proFeatureTitle, { color: colors.text }]}>
                    {feature.title}
                  </Text>
                  <Text
                    style={[styles.proFeatureDesc, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {feature.description}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Tela de vendas para não-PRO
  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0A' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" translucent />

      {/* Background Gradient */}
      <LinearGradient
        colors={isDark ? ['#0A0A0A', '#0f0f18', '#0A0A0A'] : ['#667eea', '#764ba2', '#f093fb']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Decorative Elements */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />

      {/* Back Button */}
      <SafeAreaView edges={['top']} style={styles.topBar}>
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.closeBtn}
        >
          <MaterialIcons name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero Section */}
        <Animated.View
          style={[
            styles.heroSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Badge */}
          <View style={styles.limitedBadge}>
            <MaterialIcons name="local-fire-department" size={14} color="#FFD700" />
            <Text style={styles.limitedBadgeText}>{t('pro.paywall.limitedOffer')}</Text>
          </View>

          {/* Icon */}
          <Animated.View style={[styles.heroIconWrapper, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.heroIcon}>
              <Image
                source={require('../../assets/images/ProIcon.png')}
                style={{ width: 70, height: 70 }}
                resizeMode="contain"
              />
            </View>
            <Animated.View style={[styles.heroIconGlow, { opacity: glowOpacity }]} />
          </Animated.View>

          {/* Title */}
          <Text style={styles.heroTitle}>{t('pro.paywall.heroTitle')}</Text>
          <Text style={styles.heroSubtitle}>{t('pro.paywall.heroSubtitle')}</Text>
        </Animated.View>

        {/* Price Plans Section */}
        <Animated.View
          style={[
            styles.priceSection,
            { opacity: fadeAnim, transform: [{ scale: heroScaleAnim }] },
          ]}
        >
          <Text style={styles.plansSectionTitle}>
            {t('pro.paywall.choosePlan') || 'Escolha seu plano'}
          </Text>

          {/* Lifetime Plan - Highlighted */}
          <TouchableOpacity
            style={[
              styles.planCard,
              selectedPlan === 'lifetime' && styles.planCardSelected,
              { borderColor: selectedPlan === 'lifetime' ? accent : 'rgba(255,255,255,0.1)' },
            ]}
            onPress={() => setSelectedPlan('lifetime')}
            activeOpacity={0.8}
          >
            {FALLBACK_PLANS.lifetime.discount && (
              <View style={[styles.planBadge, { backgroundColor: accent }]}>
                <Text style={styles.planBadgeText}>-{FALLBACK_PLANS.lifetime.discount} MELHOR VALOR</Text>
              </View>
            )}
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>Vitalício</Text>
                <Text style={styles.planSubtext}>{FALLBACK_PLANS.lifetime.perMonth}</Text>
              </View>
              <View style={styles.planPriceContainer}>
                {packagesLoading ? (
                  <Text style={[styles.planPrice, { color: accent }]}>Carregando...</Text>
                ) : (
                  <Text style={[styles.planPrice, { color: accent }]}>{getPlanPrice('lifetime')}</Text>
                )}
              </View>
            </View>
            {selectedPlan === 'lifetime' && (
              <View style={[styles.planCheck, { backgroundColor: accent }]}>
                <MaterialIcons name="check" size={16} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          {/* Annual Plan */}
          <TouchableOpacity
            style={[
              styles.planCard,
              selectedPlan === 'annual' && styles.planCardSelected,
              { borderColor: selectedPlan === 'annual' ? accent : 'rgba(255,255,255,0.1)' },
            ]}
            onPress={() => setSelectedPlan('annual')}
            activeOpacity={0.8}
          >
            {FALLBACK_PLANS.annual.discount && (
              <View style={[styles.planBadge, { backgroundColor: '#4ECDC4' }]}>
                <Text style={styles.planBadgeText}>-{FALLBACK_PLANS.annual.discount}</Text>
              </View>
            )}
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>Anual</Text>
                <Text style={styles.planSubtext}>{FALLBACK_PLANS.annual.perMonth}</Text>
              </View>
              <View style={styles.planPriceContainer}>
                {packagesLoading ? (
                  <Text style={[styles.planPrice, { color: selectedPlan === 'annual' ? accent : colors.text }]}>
                    Carregando...
                  </Text>
                ) : (
                  <Text
                    style={[
                      styles.planPrice,
                      { color: selectedPlan === 'annual' ? accent : colors.text },
                    ]}
                  >
                    {getPlanPrice('annual')}
                  </Text>
                )}
              </View>
            </View>
            {selectedPlan === 'annual' && (
              <View style={[styles.planCheck, { backgroundColor: accent }]}>
                <MaterialIcons name="check" size={16} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          {/* Monthly Plan */}
          <TouchableOpacity
            style={[
              styles.planCard,
              selectedPlan === 'monthly' && styles.planCardSelected,
              { borderColor: selectedPlan === 'monthly' ? accent : 'rgba(255,255,255,0.1)' },
            ]}
            onPress={() => setSelectedPlan('monthly')}
            activeOpacity={0.8}
          >
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>Mensal</Text>
                <Text style={styles.planSubtext}>cancele quando quiser</Text>
              </View>
              <View style={styles.planPriceContainer}>
                {packagesLoading ? (
                  <Text style={[styles.planPrice, { color: selectedPlan === 'monthly' ? accent : colors.text }]}>
                    Carregando...
                  </Text>
                ) : (
                  <>
                    <Text
                      style={[
                        styles.planPrice,
                        { color: selectedPlan === 'monthly' ? accent : colors.text },
                      ]}
                    >
                      {getPlanPrice('monthly')}
                    </Text>
                    <Text style={styles.planPeriod}>{FALLBACK_PLANS.monthly.label}</Text>
                  </>
                )}
              </View>
            </View>
            {selectedPlan === 'monthly' && (
              <View style={[styles.planCheck, { backgroundColor: accent }]}>
                <MaterialIcons name="check" size={16} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.guaranteeRow}>
            <View style={styles.guaranteeItem}>
              <MaterialIcons name="verified" size={16} color="#4ECDC4" />
              <Text style={styles.guaranteeText}>
                {t('pro.paywall.guaranteeDays', { days: 7 })}
              </Text>
            </View>
            <View style={styles.guaranteeItem}>
              <MaterialIcons name="lock" size={16} color="#4ECDC4" />
              <Text style={styles.guaranteeText}>Pagamento seguro</Text>
            </View>
          </View>
        </Animated.View>

        {/* Features List */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresSectionTitle}>{t('pro.paywall.unlocksTitle')}</Text>

          {features.map((feature, index) => (
            <Animated.View
              key={index}
              style={{
                opacity: cardAnimations[index],
                transform: [
                  {
                    translateX: cardAnimations[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [-30, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.featureRow}>
                <LinearGradient colors={feature.gradient as any} style={styles.featureIconSmall}>
                  <MaterialIcons name={feature.icon as any} size={18} color="#fff" />
                </LinearGradient>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDesc}>{feature.description}</Text>
                </View>
                <MaterialIcons name="check-circle" size={22} color="#4ECDC4" />
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Social Proof */}
        <View style={styles.socialProofSection}>
          <View style={styles.avatarsRow}>
            {['😎', '💪', '🏋️', '🔥', '⚡'].map((emoji, i) => (
              <View key={i} style={[styles.avatar, { marginLeft: i > 0 ? -12 : 0, zIndex: 5 - i }]}>
                <Text style={styles.avatarEmoji}>{emoji}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.socialProofText}>{t('pro.paywall.socialProof')}</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <MaterialIcons key={i} name="star" size={18} color="#FFD700" />
            ))}
            <Text style={styles.ratingText}>4.9</Text>
          </View>
        </View>

        {/* Trust Badges */}
        <View style={styles.trustRow}>
          <View style={styles.trustItem}>
            <MaterialIcons name="lock" size={18} color="rgba(255,255,255,0.7)" />
            <Text style={styles.trustText}>{t('pro.paywall.trust.paymentSecure')}</Text>
          </View>
          <View style={styles.trustDivider} />
          <View style={styles.trustItem}>
            <MaterialIcons name="refresh" size={18} color="rgba(255,255,255,0.7)" />
            <Text style={styles.trustText}>{t('pro.paywall.trust.refundGuaranteed')}</Text>
          </View>
          <View style={styles.trustDivider} />
          <View style={styles.trustItem}>
            <MaterialIcons name="support-agent" size={18} color="rgba(255,255,255,0.7)" />
            <Text style={styles.trustText}>{t('pro.paywall.trust.dedicatedSupport')}</Text>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: 180 }} />
      </ScrollView>

      {/* Fixed CTA */}
      <View style={styles.ctaContainer}>
        <BlurView intensity={isDark ? 40 : 80} tint="dark" style={styles.ctaBlur}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              onPress={onUpgradePress}
              disabled={purchasing || restoring}
              activeOpacity={0.9}
              style={styles.ctaButton}
            >
              <Animated.View
                style={[styles.ctaGlow, { opacity: glowOpacity }]}
                pointerEvents="none"
              />
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaGradient}
              >
                {purchasing ? (
                  <Text style={styles.ctaText}>{t('pro.paywall.processing')}</Text>
                ) : (
                  <>
                    <MaterialIcons name="star" size={24} color="#000" />
                    <Text style={styles.ctaText}>
                      {selectedPlan === 'lifetime'
                        ? 'Desbloquear PRO Vitalício'
                        : selectedPlan === 'annual'
                        ? 'Assinar Plano Anual'
                        : 'Assinar Plano Mensal'}{' '}
                      • {packagesLoading ? '...' : getPlanPrice(selectedPlan)}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            onPress={onRestorePress}
            disabled={purchasing || restoring}
            style={styles.restoreBtn}
          >
            <Text style={styles.restoreText}>
              {restoring
                ? t('pro.paywall.restoring')
                : t('pro.paywall.restorePurchase')}
            </Text>
          </TouchableOpacity>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Header (PRO state)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proBadgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  proBadgeHeaderText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  proContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
  },
  proHeroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  proIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  proTitle: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  proSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  proSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  proFeatureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  proFeatureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proFeatureText: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  proFeatureTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  proFeatureDesc: {
    fontSize: 13,
    marginTop: 2,
  },

  // Sales Page
  decorCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: 200,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 100 : 90,
    paddingHorizontal: SPACING.lg,
  },

  // Hero
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  limitedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,215,0,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
    marginBottom: SPACING.lg,
  },
  limitedBadgeText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroIconWrapper: {
    marginBottom: SPACING.lg,
  },
  heroIcon: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroIconGlow: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 42,
    letterSpacing: -1,
    marginBottom: SPACING.sm,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.md,
  },

  // Price
  priceSection: {
    marginBottom: SPACING.xl,
  },
  priceCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 24,
    padding: SPACING.xl,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 100,
    backgroundColor: 'rgba(255,255,255,0.1)',
    transform: [{ skewX: '-20deg' }],
  },
  discountBadge: {
    backgroundColor: '#FF4757',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  discountText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
  priceRow: {
    alignItems: 'center',
  },
  originalPrice: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.4)',
    textDecorationLine: 'line-through',
    marginBottom: 4,
  },
  priceMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  currency: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
  },
  priceValue: {
    fontSize: 64,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 64,
  },
  priceCents: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: SPACING.sm,
  },
  guaranteeRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginTop: SPACING.lg,
  },
  guaranteeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  guaranteeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
  },

  // Plan Cards
  plansSectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  planCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: SPACING.md,
    paddingTop: SPACING.lg,
    paddingRight: 50,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  planCardSelected: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  planBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderBottomLeftRadius: 10,
    borderTopRightRadius: 14,
  },
  planBadgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  planSubtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  planPriceContainer: {
    alignItems: 'flex-end',
  },
  planOriginalPrice: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
    textDecorationLine: 'line-through',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '800',
  },
  planPeriod: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  planCheck: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Features
  featuresSection: {
    marginBottom: SPACING.xl,
  },
  featuresSectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginBottom: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  featureIconSmall: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  featureDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },

  // Social Proof
  socialProofSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    paddingVertical: SPACING.lg,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
  },
  avatarsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.3)',
  },
  avatarEmoji: {
    fontSize: 20,
  },
  socialProofText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 6,
  },

  // Trust
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  trustItem: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  trustText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 14,
  },
  trustDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  // CTA
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  ctaBlur: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.OS === 'ios' ? 34 : SPACING.lg,
  },
  ctaButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  ctaGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: '#FFD700',
    borderRadius: 30,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  ctaText: {
    color: '#000',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  restoreBtn: {
    alignSelf: 'center',
    paddingVertical: SPACING.sm,
    marginTop: SPACING.xs,
  },
  restoreText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    fontWeight: '600',
  },

  // Dev
  devButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 55 : 45,
    right: SPACING.lg + 54,
    backgroundColor: '#FF4757',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  devButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
});
