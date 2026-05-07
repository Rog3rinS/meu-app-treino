import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '../../../src/i18n';
import { showAppAlert } from '../../../src/services/appAlert';
import { useIsPro } from '../../../src/services/pro';
import { THEMES, THEME_PRESETS, ThemePreset, useTheme } from '../../../src/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const PHONE_WIDTH = SCREEN_WIDTH * 0.38;
const PHONE_HEIGHT = PHONE_WIDTH * 2.1;

// ═══════════════════════════════════════════════════════════════════
// ANIMATED GLOW ORB - Mini version for preview
// ═══════════════════════════════════════════════════════════════════
const MiniGlowOrb = ({ color, size, top, left, right, bottom }: any) => {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [progress]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.4 + progress.value * 0.2,
    transform: [{ scale: 1 + progress.value * 0.05 }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          top,
          left,
          right,
          bottom,
        },
        style,
      ]}
    />
  );
};

// ═══════════════════════════════════════════════════════════════════
// PHONE PREVIEW - Simulação realista de como o app fica
// ═══════════════════════════════════════════════════════════════════
const PhonePreview = ({
  preset,
  isSelected,
  workoutLabel,
  routinesLabel,
}: {
  preset: (typeof THEME_PRESETS)[number];
  isSelected: boolean;
  workoutLabel: string;
  routinesLabel: string;
}) => {
  const presetColors = preset.id === 'purple' ? THEMES.purple.colors : THEMES.dark.colors;

  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withSpring(isSelected ? 1 : 0.94, { damping: 15 });
  }, [isSelected, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Cores dos GlowOrbs
  const glowOrbs =
    preset.id === 'purple'
      ? ['rgba(147,51,234,0.18)', 'rgba(168,85,247,0.14)']
      : ['rgba(6,182,212,0.18)', 'rgba(59,130,246,0.14)'];

  // Cores dos cards - usar as cores corretas de cada tema
  const cardGradients =
    preset.id === 'purple'
      ? [
          ['#9333ea', '#a855f7'], // purple primary gradient
          ['#7c3aed', '#c084fc'], // purple secondary gradient
        ]
      : [
          ['#06b6d4', '#3b82f6'], // cyan to blue
          ['#3b82f6', '#8b5cf6'], // blue to purple
        ];

  return (
    <Animated.View style={[styles.phoneContainer, animatedStyle]}>
      {/* Phone frame */}
      <View
        style={[
          styles.phoneFrame,
          { borderColor: isSelected ? preset.preview.primary : 'rgba(255,255,255,0.12)' },
        ]}
      >
        {/* Dynamic Island */}
        <View style={styles.dynamicIsland} />

        {/* Screen content */}
        <View style={[styles.phoneScreen, { backgroundColor: presetColors.background }]}>
          {/* Background Gradient for Purple */}
          {preset.id === 'purple' && (
            <LinearGradient colors={['#faf8fc', '#f3e8ff20']} style={StyleSheet.absoluteFill} />
          )}

          {/* Glow Orbs */}
          <MiniGlowOrb color={glowOrbs[0]} size={40} top={-15} right={-18} />
          <MiniGlowOrb color={glowOrbs[1]} size={35} bottom={60} left={-15} />

          {/* Header */}
          <View style={styles.previewHeader}>
            <View style={styles.previewLogoRow}>
              <LinearGradient
                colors={[preset.preview.primary, preset.preview.secondary]}
                style={styles.previewLogo}
              >
                <MaterialIcons name="fitness-center" size={8} color="#fff" />
              </LinearGradient>
              <View>
                <Text style={[styles.previewBrandText, { color: preset.preview.primary }]}>
                  NEVER DROP
                </Text>
                <Text style={[styles.previewTitle, { color: presetColors.text }]}>
                  {workoutLabel}
                </Text>
              </View>
            </View>
            {/* Stats badge */}
            <View
              style={[
                styles.previewStatsBadge,
                {
                  backgroundColor: preset.preview.primary + '15',
                  borderColor: preset.preview.primary + '25',
                },
              ]}
            >
              <Text style={[styles.previewStatsText, { color: preset.preview.primary }]}>7</Text>
            </View>
          </View>

          {/* Quick Actions - Mini */}
          <View style={styles.previewQuickActions}>
            {['history', 'straighten'].map((icon, i) => (
              <View
                key={i}
                style={[
                  styles.previewQuickBtn,
                  { backgroundColor: presetColors.surface, borderColor: presetColors.border },
                ]}
              >
                <LinearGradient
                  colors={preset.id === 'purple' ? ['#9333ea', '#a855f7'] : ['#06b6d4', '#3b82f6']}
                  style={styles.previewQuickIcon}
                >
                  <MaterialIcons name={icon as any} size={8} color="#fff" />
                </LinearGradient>
              </View>
            ))}
          </View>

          {/* Section Label */}
          <Text style={[styles.previewSectionLabel, { color: preset.preview.primary }]}>
            {routinesLabel}
          </Text>

          {/* Routine Cards */}
          {cardGradients.map((colors, i) => (
            <View
              key={i}
              style={[
                styles.previewCard,
                { backgroundColor: presetColors.card, borderColor: presetColors.border },
              ]}
            >
              <LinearGradient colors={colors as any} style={styles.previewCardLine} />
              <View style={styles.previewCardContent}>
                <LinearGradient colors={colors as any} style={styles.previewCardIcon}>
                  <MaterialIcons name="fitness-center" size={8} color="#fff" />
                </LinearGradient>
                <View style={styles.previewCardText}>
                  <View
                    style={[
                      styles.previewTextLine,
                      { backgroundColor: presetColors.text, width: 35 },
                    ]}
                  />
                  <View
                    style={[
                      styles.previewTextLine,
                      { backgroundColor: presetColors.textSecondary, width: 25 },
                    ]}
                  />
                </View>
              </View>
            </View>
          ))}

          {/* Tab Bar */}
          <View
            style={[
              styles.previewTabBar,
              { backgroundColor: presetColors.card, borderColor: presetColors.border },
            ]}
          >
            <View style={[styles.previewTab, { backgroundColor: preset.preview.primary + '15' }]}>
              <MaterialIcons name="fitness-center" size={10} color={preset.preview.primary} />
            </View>
            <MaterialIcons name="person" size={10} color={presetColors.textSecondary} />
          </View>
        </View>
      </View>

      {/* Theme name below phone */}
      <View style={styles.phoneLabelContainer}>
        <Text style={[styles.phoneLabel, { color: isSelected ? preset.preview.primary : '#666' }]}>
          {preset.name}
        </Text>
        {isSelected && (
          <View style={[styles.selectedDot, { backgroundColor: preset.preview.primary }]} />
        )}
      </View>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════════
// MAIN SCREEN
// ═══════════════════════════════════════════════════════════════════
export default function AppearanceScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
  const isPro = useIsPro();

  const [selectedPreset, setSelectedPreset] = useState<ThemePreset>(theme.preset || 'default');
  const [previewPreset, setPreviewPreset] = useState<ThemePreset>(theme.preset || 'default');

  // Cores baseadas no tema ATUAL (não no preview)
  const currentColors = THEMES[theme.mode as keyof typeof THEMES]?.colors || THEMES.dark.colors;
  const isLightMode = theme.mode === 'purple' || theme.mode === 'light';

  const handleSelectPreset = (presetId: ThemePreset) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    const isLocked = preset?.isPro && !isPro;

    // Sempre permite visualizar no preview
    setPreviewPreset(presetId);

    // Só seleciona de verdade se não for bloqueado
    if (!isLocked) {
      setSelectedPreset(presetId);
    }
  };

  const handleApply = () => {
    // Apply what the user is currently previewing (what they think is selected).
    const intendedPreset = previewPreset;
    const preset = THEME_PRESETS.find((p) => p.id === intendedPreset);
    const isLocked = preset?.isPro && !isPro;

    if (isLocked) {
      showAppAlert({
        title: t('pro.lockTitle'),
        message: t('appearance.proThemeLockedMsg'),
      });
      return;
    }

    setSelectedPreset(intendedPreset);
    theme.setPreset(intendedPreset);
    showAppAlert({
      title: t('appearance.appliedTitle'),
      message: t('appearance.appliedMsg'),
    });
  };

  // Se usuário não-PRO tenta ver tema PRO, mostra preview mas bloqueia aplicar
  const previewPresetData = THEME_PRESETS.find((p) => p.id === previewPreset);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const selectedPresetData = THEME_PRESETS.find((p) => p.id === selectedPreset);
  const isPreviewLocked = previewPresetData?.isPro && !isPro;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={isLightMode ? 'dark-content' : 'light-content'}
        backgroundColor={currentColors.background}
      />

      {/* HEADER */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.header, { borderBottomColor: currentColors.border }]}
      >
        <TouchableOpacity
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/settings/settings')
          }
          style={[styles.backBtn, { backgroundColor: currentColors.card }]}
        >
          <MaterialIcons name="arrow-back" size={24} color={currentColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: currentColors.text }]}>
          {t('appearance.title')}
        </Text>
        <View style={{ width: 40 }} />
      </Animated.View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* SECTION TITLE */}
        <Animated.Text
          entering={FadeInDown.delay(100).springify()}
          style={[styles.sectionTitle, { color: currentColors.textSecondary }]}
        >
          {t('appearance.chooseThemeTitle')}
        </Animated.Text>

        <Animated.Text
          entering={FadeInDown.delay(150).springify()}
          style={[
            styles.sectionSubtitle,
            { color: currentColors.textTertiary || currentColors.textSecondary },
          ]}
        >
          {t('appearance.chooseThemeSubtitle')}
        </Animated.Text>

        {/* PHONE PREVIEWS */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.phonesContainer}>
          {THEME_PRESETS.map((preset) => (
            <TouchableOpacity
              key={preset.id}
              activeOpacity={0.9}
              onPress={() => handleSelectPreset(preset.id as ThemePreset)}
              style={styles.phoneWrapper}
            >
              <PhonePreview
                preset={preset}
                isSelected={previewPreset === preset.id}
                workoutLabel={t('tabs.workout')}
                routinesLabel={t('home.section.all')}
              />

              {/* PRO Badge overlay */}
              {preset.isPro && !isPro && (
                <View style={styles.proBadgeOverlay}>
                  <LinearGradient
                    colors={[preset.preview.primary, preset.preview.secondary]}
                    style={styles.proBadge}
                  >
                    <MaterialIcons name="lock" size={9} color="#fff" />
                    <Text style={styles.proBadgeText}>PRO</Text>
                  </LinearGradient>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* THEME INFO CARD */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.infoSection}>
          <View
            style={[
              styles.infoCard,
              { backgroundColor: currentColors.card, borderColor: currentColors.border },
            ]}
          >
            {/* Header do card */}
            <View style={styles.infoCardHeader}>
              <LinearGradient
                colors={[
                  previewPresetData?.preview.primary || '#06b6d4',
                  previewPresetData?.preview.secondary || '#3b82f6',
                ]}
                style={styles.infoCardIcon}
              >
                <MaterialIcons name="palette" size={18} color="#fff" />
              </LinearGradient>
              <View style={styles.infoCardTitleContainer}>
                <Text style={[styles.infoCardTitle, { color: currentColors.text }]}>
                  {previewPresetData
                    ? t(`themePresets.${previewPresetData.id}.name`)
                    : t('themePresets.default.name')}
                </Text>
                <Text style={[styles.infoCardSubtitle, { color: currentColors.textSecondary }]}>
                  {previewPresetData
                    ? t(`themePresets.${previewPresetData.id}.description`)
                    : t('themePresets.default.description')}
                </Text>
              </View>
              {isPreviewLocked && (
                <View
                  style={[
                    styles.lockedTag,
                    { backgroundColor: previewPresetData?.preview.primary + '20' },
                  ]}
                >
                  <MaterialIcons name="lock" size={12} color={previewPresetData?.preview.primary} />
                  <Text
                    style={[styles.lockedTagText, { color: previewPresetData?.preview.primary }]}
                  >
                    PRO
                  </Text>
                </View>
              )}
            </View>

            {/* Features */}
            <View style={styles.infoFeatures}>
              <FeatureItem
                icon="brightness-6"
                text={
                  previewPreset === 'purple'
                    ? t('appearance.feature.lightElegant')
                    : t('appearance.feature.darkImmersive')
                }
                color={previewPresetData?.preview.primary || '#06b6d4'}
                textColor={currentColors.text}
              />
              <FeatureItem
                icon="auto-awesome"
                text={
                  previewPreset === 'purple'
                    ? t('appearance.feature.purpleGlowOrbs')
                    : t('appearance.feature.cyanGlowOrbs')
                }
                color={previewPresetData?.preview.primary || '#06b6d4'}
                textColor={currentColors.text}
              />
              <FeatureItem
                icon="gradient"
                text={
                  previewPreset === 'purple'
                    ? t('appearance.feature.purpleCards')
                    : t('appearance.feature.multicolorCards')
                }
                color={previewPresetData?.preview.primary || '#06b6d4'}
                textColor={currentColors.text}
              />
            </View>
          </View>
        </Animated.View>

        {/* APP ICON SECTION */}
        <Animated.View entering={FadeInDown.delay(350).springify()}>
          <Text style={[styles.sectionTitle, { color: currentColors.textSecondary, marginTop: 8 }]}>
            {t('appearance.appIconTitle')}
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              if (!isPro) {
                showAppAlert({ title: t('pro.lockTitle'), message: t('pro.lockMsg') });
                return;
              }
              router.push('/pro/app-icon');
            }}
            style={[
              styles.appIconCard,
              { backgroundColor: currentColors.card, borderColor: currentColors.border },
            ]}
          >
            <View
              style={[
                styles.appIconPreview,
                { backgroundColor: currentColors.background, borderColor: currentColors.border },
              ]}
            >
              <MaterialIcons
                name={isPro ? 'auto-awesome' : 'lock'}
                size={20}
                color={isPro ? currentColors.primary : currentColors.textSecondary}
              />
            </View>
            <View style={styles.appIconInfo}>
              <Text style={[styles.appIconTitle, { color: currentColors.text }]}>
                {t('appearance.appIconCustomizeTitle')}
              </Text>
              <Text style={[styles.appIconSubtitle, { color: currentColors.textSecondary }]}>
                {isPro ? t('appearance.appIconCustomizeSubtitlePro') : t('data.proOnly')}
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={currentColors.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Spacer for footer */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FOOTER */}
      <View
        style={[
          styles.footer,
          { backgroundColor: currentColors.card, borderTopColor: currentColors.border },
        ]}
      >
        <TouchableOpacity style={styles.applyBtn} onPress={handleApply} activeOpacity={0.85}>
          <LinearGradient
            colors={
              isPreviewLocked
                ? ['#555', '#444']
                : [
                    previewPresetData?.preview.primary || '#06b6d4',
                    previewPresetData?.preview.secondary || '#3b82f6',
                  ]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.applyBtnGradient}
          >
            {isPreviewLocked && (
              <MaterialIcons name="lock" size={18} color="#fff" style={{ marginRight: 8 }} />
            )}
            <Text style={styles.applyBtnText}>
              {isPreviewLocked ? t('appearance.unlockWithPro') : t('appearance.applyTheme')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ═══════════════════════════════════════════════════════════════════
// FEATURE ITEM COMPONENT
// ═══════════════════════════════════════════════════════════════════
const FeatureItem = ({
  icon,
  text,
  color,
  textColor,
}: {
  icon: string;
  text: string;
  color: string;
  textColor: string;
}) => (
  <View style={styles.featureItem}>
    <MaterialIcons name={icon as any} size={16} color={color} />
    <Text style={[styles.featureText, { color: textColor }]}>{text}</Text>
  </View>
);

// ═══════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  backBtn: { padding: 8, borderRadius: 12 },

  content: { padding: 20 },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 1.2,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginBottom: 20,
  },

  // Phone Previews
  phonesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
  },
  phoneWrapper: {
    alignItems: 'center',
  },
  phoneContainer: {
    alignItems: 'center',
  },
  phoneFrame: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    borderRadius: 20,
    borderWidth: 2.5,
    backgroundColor: '#1a1a24',
    padding: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  dynamicIsland: {
    position: 'absolute',
    top: 7,
    left: '50%',
    marginLeft: -18,
    width: 36,
    height: 10,
    backgroundColor: '#000',
    borderRadius: 6,
    zIndex: 10,
  },
  phoneScreen: {
    flex: 1,
    borderRadius: 17,
    overflow: 'hidden',
    paddingTop: 20,
    paddingHorizontal: 6,
  },

  // Preview elements
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  previewLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  previewLogo: {
    width: 16,
    height: 16,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBrandText: {
    fontSize: 5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  previewTitle: {
    fontSize: 8,
    fontWeight: '700',
  },
  previewStatsBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewStatsText: {
    fontSize: 7,
    fontWeight: '800',
  },

  previewQuickActions: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8,
  },
  previewQuickBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 0.5,
  },
  previewQuickIcon: {
    width: 14,
    height: 14,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },

  previewSectionLabel: {
    fontSize: 5,
    fontWeight: '800',
    letterSpacing: 0.3,
    marginBottom: 4,
  },

  previewCard: {
    flexDirection: 'row',
    marginBottom: 4,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  previewCardLine: {
    width: 2,
  },
  previewCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    gap: 6,
  },
  previewCardIcon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCardText: {
    gap: 3,
  },
  previewTextLine: {
    height: 3,
    borderRadius: 1.5,
    opacity: 0.7,
  },

  previewTabBar: {
    position: 'absolute',
    bottom: 4,
    left: 6,
    right: 6,
    height: 24,
    borderRadius: 12,
    borderWidth: 0.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
  },
  previewTab: {
    padding: 4,
    borderRadius: 6,
  },

  phoneLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 5,
  },
  phoneLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  selectedDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },

  proBadgeOverlay: {
    position: 'absolute',
    top: 8,
    right: 0,
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 3,
  },
  proBadgeText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '800',
  },

  // Info Section
  infoSection: {
    marginBottom: 20,
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  infoCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCardTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  infoCardSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  lockedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  lockedTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  infoFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  featureText: {
    fontSize: 12,
    fontWeight: '500',
  },

  // App Icon Section
  appIconCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginTop: 8,
  },
  appIconPreview: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  appIconInfo: {
    flex: 1,
  },
  appIconTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  appIconSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  applyBtn: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  applyBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
