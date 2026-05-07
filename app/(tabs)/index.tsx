import { MaterialIcons } from '@expo/vector-icons';
import { Q } from '@nozbe/watermelondb';
import { withObservables } from '@nozbe/watermelondb/react';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RectButton, Swipeable } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FreeIcon, ProIcon } from '../../src/components/PlanIcons';
import { database } from '../../src/db';
import Routine from '../../src/db/models/Routine';
import RoutineExercise from '../../src/db/models/RoutineExercise';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { useAuth } from '../../src/services/auth';
import { reportError } from '../../src/services/errorReporting';
import { useIsPro } from '../../src/services/pro';
import { useTheme } from '../../src/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ═══════════════════════════════════════════════════════════════════
// STATIC COLORS - Cores que não mudam com tema (usadas nos StyleSheet)
// ═══════════════════════════════════════════════════════════════════
const ACCENT = {
  cyan: '#06b6d4',
  blue: '#3b82f6',
  purple: '#a855f7',
  pink: '#ec4899',
  emerald: '#10b981',
  amber: '#f59e0b',
  orange: '#f97316',
  rose: '#f43f5e',
  violet: '#8b5cf6',
  teal: '#14b8a6',
  indigo: '#6366f1',
};

// Default dark theme colors for static StyleSheet (will be overridden dynamically)
const C = {
  bg: '#0a0a0f',
  surface: '#12121a',
  card: '#1a1a24',
  input: '#15151e',
  cyan: '#06b6d4',
  purple: '#a855f7',
  amber: '#f59e0b',
  text: '#ffffff',
  textSecondary: 'rgba(255,255,255,0.60)',
  textMuted: 'rgba(255,255,255,0.38)',
  border: 'rgba(255,255,255,0.08)',
};

const CARD_COLORS = [
  { gradient: [ACCENT.cyan, ACCENT.blue] as const, accent: ACCENT.cyan, glow: ACCENT.cyan + '20' },
  {
    gradient: [ACCENT.purple, ACCENT.pink] as const,
    accent: ACCENT.purple,
    glow: ACCENT.purple + '20',
  },
  {
    gradient: [ACCENT.emerald, ACCENT.teal] as const,
    accent: ACCENT.emerald,
    glow: ACCENT.emerald + '20',
  },
  {
    gradient: [ACCENT.orange, ACCENT.amber] as const,
    accent: ACCENT.orange,
    glow: ACCENT.orange + '20',
  },
  { gradient: [ACCENT.rose, ACCENT.pink] as const, accent: ACCENT.rose, glow: ACCENT.rose + '20' },
  {
    gradient: [ACCENT.violet, ACCENT.indigo] as const,
    accent: ACCENT.violet,
    glow: ACCENT.violet + '20',
  },
];

// Card colors dinâmicas para tema Purple Edition
const PURPLE_CARD_COLORS = [
  { gradient: ['#9333ea', '#a855f7'] as const, accent: '#9333ea', glow: '#9333ea20' },
  { gradient: ['#7c3aed', '#a78bfa'] as const, accent: '#7c3aed', glow: '#7c3aed20' },
  { gradient: ['#8b5cf6', '#c4b5fd'] as const, accent: '#8b5cf6', glow: '#8b5cf620' },
  { gradient: ['#6d28d9', '#8b5cf6'] as const, accent: '#6d28d9', glow: '#6d28d920' },
  { gradient: ['#7e22ce', '#a855f7'] as const, accent: '#7e22ce', glow: '#7e22ce20' },
  { gradient: ['#9333ea', '#c084fc'] as const, accent: '#9333ea', glow: '#9333ea20' },
];

type SortType = 'recent' | 'name' | 'created';
type FilterType = 'all' | 'active' | 'favorites';

// ═══════════════════════════════════════════════════════════════════
// ANIMATED GLOW ORB - Respira suavemente, cor é estática por tema
// ═══════════════════════════════════════════════════════════════════
const GlowOrb = ({ color, size, top, left, right, bottom, delay = 0 }: any) => {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    // Animação muito mais lenta e suave - apenas opacidade e escala
    progress.value = withRepeat(
      withTiming(1, {
        duration: 8000 + delay * 2,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => {
    // Apenas variação suave de opacidade e escala - COR NÃO MUDA
    const opacity = 0.5 + progress.value * 0.3; // Range: 0.5 to 0.8
    const scale = 1 + progress.value * 0.08; // Pequeno efeito de respiração

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color, // COR ESTÁTICA - vem do tema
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
// PREMIUM PLAN BADGE - Design inovador com glassmorphism
// ═══════════════════════════════════════════════════════════════════
const PlanBadge = ({
  isPro,
  onPress,
  themeColors,
  isLightMode,
}: {
  isPro: boolean;
  onPress: () => void;
  themeColors: any;
  isLightMode: boolean;
}) => {
  // Animação de pulse sutil para PRO
  const pulseValue = useSharedValue(1);
  const shimmerValue = useSharedValue(0);

  React.useEffect(() => {
    if (isPro) {
      pulseValue.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
      shimmerValue.value = withRepeat(
        withTiming(1, { duration: 2500, easing: Easing.linear }),
        -1,
        false,
      );
    }
  }, [isPro, pulseValue, shimmerValue]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: 0.4,
    transform: [{ translateX: shimmerValue.value * 120 - 60 }],
  }));

  if (isPro) {
    return (
      <Pressable onPress={onPress}>
        <Animated.View style={[styles.premiumBadge, pulseStyle]}>
          {/* Outer glow */}
          <View style={styles.premiumGlow} />

          {/* Main container with gradient border */}
          <LinearGradient
            colors={['rgba(251,191,36,0.3)', 'rgba(245,158,11,0.15)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.premiumContainer}
          >
            {/* Inner glass effect */}
            <View
              style={[
                styles.premiumInner,
                {
                  backgroundColor: isLightMode ? 'rgba(255,255,255,0.92)' : 'rgba(20,20,25,0.95)',
                },
              ]}
            >
              {/* Shimmer effect */}
              <Animated.View style={[styles.premiumShimmer, shimmerStyle]} />

              {/* Icon with golden ring */}
              <View style={styles.premiumIconRing}>
                <LinearGradient
                  colors={['#fbbf24', '#f59e0b', '#d97706']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.premiumIconBg}
                >
                  <ProIcon size={24} color="#fff" />
                </LinearGradient>
              </View>

              {/* PRO text with gradient */}
              <View style={styles.premiumTextContainer}>
                <Text style={styles.premiumLabel}>NEVER DROP</Text>
                <LinearGradient
                  colors={['#fbbf24', '#f59e0b']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.premiumTextGradient}
                >
                  <Text style={[styles.premiumText, { color: '#fff' }]}>PRO</Text>
                </LinearGradient>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>
      </Pressable>
    );
  }

  // FREE badge - Clean and minimal
  return (
    <Pressable onPress={onPress}>
      <View
        style={[
          styles.freeBadge,
          {
            backgroundColor: isLightMode ? themeColors.surface : 'rgba(30,30,38,0.9)',
            borderColor: isLightMode ? themeColors.border : 'rgba(255,255,255,0.08)',
          },
        ]}
      >
        {/* Subtle inner border */}
        <View style={styles.freeInner}>
          {/* Icon container */}
          <View
            style={[
              styles.freeIconContainer,
              {
                backgroundColor: isLightMode ? themeColors.input : 'rgba(255,255,255,0.06)',
                borderColor: isLightMode ? themeColors.border : 'rgba(255,255,255,0.08)',
              },
            ]}
          >
            <FreeIcon size={26} color={themeColors.icon} />
          </View>

          {/* Text */}
          <View style={styles.freeTextContainer}>
            <Text style={[styles.freeLabel, { color: themeColors.textMuted }]}>NEVER DROP</Text>
            <Text style={[styles.freeText, { color: themeColors.textSecondary }]}>FREE</Text>
          </View>

          {/* Upgrade arrow hint */}
          <View style={styles.freeUpgradeHint}>
            <MaterialIcons name="arrow-forward-ios" size={10} color={themeColors.textMuted} />
          </View>
        </View>
      </View>
    </Pressable>
  );
};

// ═══════════════════════════════════════════════════════════════════
// HEADER - Maior e mais impactante
// ═══════════════════════════════════════════════════════════════════
const Header = ({
  isPro,
  themeColors,
  isLightMode,
  title,
}: {
  isPro: boolean;
  themeColors: any;
  isLightMode: boolean;
  title: string;
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={[styles.header, { paddingTop: insets.top + 16 }]}
    >
      <View style={styles.headerLeft}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={[themeColors.primary, themeColors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <MaterialIcons name="fitness-center" size={30} color="#fff" />
          </LinearGradient>
          {/* Glow effect */}
          <View style={[styles.logoGlow, { backgroundColor: themeColors.primary + '15' }]} />
        </View>
        <View>
          <Text style={[styles.brandText, { color: themeColors.primary }]}>NEVER DROP</Text>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>{title}</Text>
        </View>
      </View>

      <View style={styles.headerRight}>
        <PlanBadge
          isPro={isPro}
          onPress={() => router.push('/pro')}
          themeColors={themeColors}
          isLightMode={isLightMode}
        />
      </View>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════════
// SEARCH + FILTER ROW - Mais espaçoso
// ═══════════════════════════════════════════════════════════════════
const SearchFilterRow = ({
  searchValue,
  onSearchChange,
  onFilterPress,
  hasActiveFilters,
  themeColors,
  isLightMode,
  searchPlaceholder,
}: {
  searchValue: string;
  onSearchChange: (text: string) => void;
  onFilterPress: () => void;
  hasActiveFilters: boolean;
  themeColors: any;
  isLightMode: boolean;
  searchPlaceholder: string;
}) => (
  <Animated.View entering={FadeInDown.delay(50).springify()} style={styles.searchRow}>
    <View
      style={[
        styles.searchContainer,
        { backgroundColor: themeColors.input, borderColor: themeColors.border },
      ]}
    >
      <MaterialIcons name="search" size={20} color={themeColors.textMuted} />
      <TextInput
        value={searchValue}
        onChangeText={onSearchChange}
        placeholder={searchPlaceholder}
        placeholderTextColor={themeColors.textMuted}
        style={[styles.searchInput, { color: themeColors.text }]}
      />
      {searchValue.length > 0 && (
        <Pressable onPress={() => onSearchChange('')} hitSlop={10}>
          <MaterialIcons name="close" size={18} color={themeColors.textMuted} />
        </Pressable>
      )}
    </View>

    <Pressable
      onPress={onFilterPress}
      style={[
        styles.filterBtn,
        { backgroundColor: themeColors.surface, borderColor: themeColors.border },
      ]}
    >
      {hasActiveFilters ? (
        <LinearGradient
          colors={[themeColors.primary, themeColors.secondary]}
          style={styles.filterBtnActive}
        >
          <MaterialIcons name="tune" size={20} color="#fff" />
        </LinearGradient>
      ) : (
        <MaterialIcons name="tune" size={20} color={themeColors.text} />
      )}
      {hasActiveFilters && (
        <View style={[styles.filterDot, { backgroundColor: themeColors.primary }]} />
      )}
    </Pressable>
  </Animated.View>
);

// ═══════════════════════════════════════════════════════════════════
// FILTER MODAL
// ═══════════════════════════════════════════════════════════════════
const FilterModal = ({
  visible,
  onClose,
  sortBy,
  filterBy,
  onSortChange,
  onFilterChange,
  themeColors,
  isLightMode,
  title,
  sortByLabel,
  showLabel,
  sortOptions,
  filterOptions,
  applyLabel,
}: {
  visible: boolean;
  onClose: () => void;
  sortBy: SortType;
  filterBy: FilterType;
  onSortChange: (sort: SortType) => void;
  onFilterChange: (filter: FilterType) => void;
  themeColors: any;
  isLightMode: boolean;
  title: string;
  sortByLabel: string;
  showLabel: string;
  sortOptions: { key: SortType; label: string; icon: keyof typeof MaterialIcons.glyphMap }[];
  filterOptions: { key: FilterType; label: string; icon: keyof typeof MaterialIcons.glyphMap }[];
  applyLabel: string;
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={[
            styles.modalContent,
            {
              paddingBottom: Math.max(insets.bottom, 24) + 20,
              backgroundColor: themeColors.surface,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.modalHandle, { backgroundColor: themeColors.border }]} />

          <Text style={[styles.modalTitle, { color: themeColors.text }]}>{title}</Text>

          <Text style={[styles.modalSectionTitle, { color: themeColors.textMuted }]}>
            {sortByLabel}
          </Text>
          <View style={styles.modalOptions}>
            {sortOptions.map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => onSortChange(opt.key)}
                style={[
                  styles.modalOption,
                  { backgroundColor: themeColors.card, borderColor: themeColors.border },
                  sortBy === opt.key && {
                    borderColor: themeColors.primary,
                    backgroundColor: themeColors.primary + '12',
                  },
                ]}
              >
                <View
                  style={[
                    styles.modalOptionIcon,
                    { backgroundColor: themeColors.surface },
                    sortBy === opt.key && { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <MaterialIcons
                    name={opt.icon}
                    size={20}
                    color={sortBy === opt.key ? themeColors.primary : themeColors.textMuted}
                  />
                </View>
                <Text
                  style={[
                    styles.modalOptionText,
                    { color: themeColors.textSecondary },
                    sortBy === opt.key && { color: themeColors.text },
                  ]}
                >
                  {opt.label}
                </Text>
                {sortBy === opt.key && (
                  <MaterialIcons name="check" size={20} color={themeColors.primary} />
                )}
              </Pressable>
            ))}
          </View>

          <Text style={[styles.modalSectionTitle, { color: themeColors.textMuted }]}>
            {showLabel}
          </Text>
          <View style={styles.modalOptions}>
            {filterOptions.map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => onFilterChange(opt.key)}
                style={[
                  styles.modalOption,
                  { backgroundColor: themeColors.card, borderColor: themeColors.border },
                  filterBy === opt.key && {
                    borderColor: themeColors.primary,
                    backgroundColor: themeColors.primary + '12',
                  },
                ]}
              >
                <View
                  style={[
                    styles.modalOptionIcon,
                    { backgroundColor: themeColors.surface },
                    filterBy === opt.key && { backgroundColor: themeColors.primary + '20' },
                  ]}
                >
                  <MaterialIcons
                    name={opt.icon}
                    size={20}
                    color={filterBy === opt.key ? themeColors.primary : themeColors.textMuted}
                  />
                </View>
                <Text
                  style={[
                    styles.modalOptionText,
                    { color: themeColors.textSecondary },
                    filterBy === opt.key && { color: themeColors.text },
                  ]}
                >
                  {opt.label}
                </Text>
                {filterBy === opt.key && (
                  <MaterialIcons name="check" size={20} color={themeColors.primary} />
                )}
              </Pressable>
            ))}
          </View>

          <Pressable onPress={onClose}>
            <LinearGradient
              colors={[themeColors.primary, themeColors.secondary]}
              style={styles.modalCloseBtn}
            >
              <Text style={styles.modalCloseBtnText}>{applyLabel}</Text>
            </LinearGradient>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// ═══════════════════════════════════════════════════════════════════
// QUICK ACTIONS - Maior e com mais vida (cores dinâmicas por tema)
// ═══════════════════════════════════════════════════════════════════
const QuickActionsSection = ({
  themeColors,
  isLightMode,
  title,
  actions,
}: {
  themeColors: any;
  isLightMode: boolean;
  title: string;
  actions: { icon: string; label: string; route: string }[];
}) => {
  const router = useRouter();

  // Cores dinâmicas baseadas no tema
  const isPurple =
    themeColors.primary === '#9333ea' || themeColors.primary?.toLowerCase()?.includes('9333');

  const getActionColors = (index: number): readonly [string, string] => {
    // Purple Edition - tons roxos variados (todos os botões roxos)
    if (isPurple) {
      const purpleShades: readonly [string, string][] = [
        ['#9333ea', '#c084fc'] as const, // roxo vibrante
        ['#7c3aed', '#a78bfa'] as const, // violet
        ['#6366f1', '#818cf8'] as const, // indigo
      ];
      return purpleShades[index % purpleShades.length];
    }
    // Never Drop - cores harmoniosas com cyan
    const defaultColors: readonly [string, string][] = [
      [ACCENT.cyan, '#22d3ee'] as const, // cyan mais brilhante
      [ACCENT.emerald, ACCENT.teal] as const, // verde/teal
      [ACCENT.violet, ACCENT.indigo] as const, // roxo/indigo
    ];
    return defaultColors[index % defaultColors.length];
  };

  return (
    <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.quickSection}>
      <Text style={[styles.sectionLabel, { color: themeColors.primary, marginBottom: 14 }]}>
        {title}
      </Text>
      <View style={styles.quickActions}>
        {actions.map((action, i) => (
          <Pressable
            key={i}
            onPress={() => router.push(action.route as any)}
            style={({ pressed }) => [
              styles.quickAction,
              { backgroundColor: themeColors.surface, borderColor: themeColors.border },
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
            ]}
          >
            <View style={styles.quickActionGlow}>
              <LinearGradient
                colors={getActionColors(i)}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.quickActionIcon}
              >
                <MaterialIcons name={action.icon as any} size={26} color="#fff" />
              </LinearGradient>
            </View>
            <Text
              style={[styles.quickActionLabel, { color: themeColors.text }]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════════
// ROUTINE CARD - Maior, com mais detalhes (cores dinâmicas por tema)
// ═══════════════════════════════════════════════════════════════════
// eslint-disable-next-line react/display-name
const RoutineCard = React.memo(
  ({
    routine,
    index,
    danger,
    onPress,
    onLongPress,
    onEdit,
    onFavorite,
    themeColors,
    isLightMode,
    isPurpleTheme,
  }: {
    routine: Routine;
    index: number;
    danger?: boolean;
    onPress: () => void;
    onLongPress: () => void;
    onEdit: () => void;
    onFavorite: () => void;
    themeColors: any;
    isLightMode: boolean;
    isPurpleTheme?: boolean;
  }) => {
    const { t, locale } = useI18n();
    // Usa cores roxas se tema purple ativo
    const cardColors = isPurpleTheme ? PURPLE_CARD_COLORS : CARD_COLORS;
    const colorSet = cardColors[index % cardColors.length];
    const isActive = routine.isActive;
    const scale = useSharedValue(1);

    const cardStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    return (
      <Animated.View
        entering={FadeInDown.delay(100 + index * 60).springify()}
        layout={Layout.springify()}
      >
        <AnimatedPressable
          onPress={onPress}
          onLongPress={onLongPress}
          delayLongPress={280}
          onPressIn={() => {
            scale.value = withSpring(0.97, { damping: 15, stiffness: 150 });
          }}
          onPressOut={() => {
            scale.value = withSpring(1, { damping: 15, stiffness: 150 });
          }}
          style={[
            styles.card,
            {
              backgroundColor:
                danger && typeof themeColors.error === 'string' && themeColors.error.startsWith('#')
                  ? `${themeColors.error}14`
                  : themeColors.card,
              borderColor: danger ? themeColors.error : themeColors.border,
            },
            cardStyle,
          ]}
        >
          {/* Top gradient line */}
          <LinearGradient
            colors={colorSet.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardLine}
          />

          <View style={styles.cardBody}>
            {/* Icon with glow */}
            <View style={[styles.cardIconWrapper, { shadowColor: colorSet.accent }]}>
              <LinearGradient
                colors={colorSet.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardIcon}
              >
                <MaterialIcons name="fitness-center" size={26} color="#fff" />
              </LinearGradient>
            </View>

            {/* Content */}
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, { color: themeColors.text }]} numberOfLines={1}>
                {routine.name}
              </Text>
              <Text
                style={[styles.cardGoal, { color: themeColors.textSecondary }]}
                numberOfLines={1}
              >
                {routine.goal || t('routine.goal.custom')}
              </Text>
              <View style={styles.cardMeta}>
                <View style={styles.cardMetaItem}>
                  <MaterialIcons name="schedule" size={14} color={themeColors.textMuted} />
                  <Text style={[styles.cardMetaText, { color: themeColors.textMuted }]}>
                    {routine.lastUsed
                      ? new Date(routine.lastUsed).toLocaleDateString(locale, {
                          day: 'numeric',
                          month: 'short',
                        })
                      : t('routine.lastUsed.never')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.cardActions}>
              <Pressable
                onPress={onEdit}
                hitSlop={10}
                style={({ pressed }) => [styles.cardActionBtn, pressed && { opacity: 0.6 }]}
              >
                <MaterialIcons name="edit" size={22} color={themeColors.textMuted} />
              </Pressable>

              <Pressable
                onPress={onFavorite}
                hitSlop={10}
                style={({ pressed }) => [styles.cardActionBtn, pressed && { opacity: 0.6 }]}
              >
                <MaterialIcons
                  name={isActive ? 'star' : 'star-outline'}
                  size={26}
                  color={isActive ? ACCENT.amber : themeColors.textMuted}
                />
              </Pressable>

              <View style={[styles.cardArrow, { backgroundColor: colorSet.accent + '18' }]}>
                <MaterialIcons name="chevron-right" size={24} color={colorSet.accent} />
              </View>
            </View>
          </View>
        </AnimatedPressable>
      </Animated.View>
    );
  },
);

// ═══════════════════════════════════════════════════════════════════
// EMPTY STATE
// ═══════════════════════════════════════════════════════════════════
const EmptyState = ({
  onPress,
  isFiltered,
  themeColors,
  isLightMode,
  filteredTitle,
  filteredSubtitle,
  emptyTitle,
  emptySubtitle,
  ctaLabel,
}: {
  onPress: () => void;
  isFiltered: boolean;
  themeColors: any;
  isLightMode: boolean;
  filteredTitle: string;
  filteredSubtitle: string;
  emptyTitle: string;
  emptySubtitle: string;
  ctaLabel: string;
}) => {
  const pulseScale = useSharedValue(1);

  React.useEffect(() => {
    if (!isFiltered) {
      pulseScale.value = withRepeat(
        withSequence(withTiming(1.05, { duration: 1500 }), withTiming(1, { duration: 1500 })),
        -1,
        true,
      );
    }
  }, [isFiltered, pulseScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  if (isFiltered) {
    return (
      <View style={styles.emptyFiltered}>
        <MaterialIcons name="search-off" size={56} color={themeColors.textMuted} />
        <Text style={[styles.emptyFilteredText, { color: themeColors.text }]}>{filteredTitle}</Text>
        <Text style={[styles.emptyFilteredSubtext, { color: themeColors.textMuted }]}>
          {filteredSubtitle}
        </Text>
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeIn.delay(100)}
      style={[
        styles.empty,
        // In light themes (including purple), prefer a card-like surface so it doesn't look black.
        isLightMode ? { backgroundColor: themeColors.card } : null,
      ]}
    >
      <Animated.View style={animatedStyle}>
        <LinearGradient
          colors={[themeColors.primary, themeColors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.emptyIcon}
        >
          <MaterialIcons name="add" size={40} color="#fff" />
        </LinearGradient>
      </Animated.View>

      <Text style={[styles.emptyTitle, { color: themeColors.text }]}>{emptyTitle}</Text>
      <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>{emptySubtitle}</Text>

      <Pressable onPress={onPress}>
        <LinearGradient
          colors={[themeColors.primary, themeColors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.emptyBtn}
        >
          <MaterialIcons name="add" size={22} color="#fff" />
          <Text style={styles.emptyBtnText}>{ctaLabel}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
};

// ═══════════════════════════════════════════════════════════════════
// MAIN SCREEN
// ═══════════════════════════════════════════════════════════════════
const HomeScreen = ({ routines }: { routines: Routine[] }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { t, locale: _unusedLocale } = useI18n();
  const { session } = useAuth();
  const isPro = useIsPro();
  const { colors, mode } = useTheme();
  const userId = session?.user?.id;

  // Theme-aware colors
  const TC = useMemo(
    () => ({
      bg: colors.background,
      surface: colors.surface,
      card: colors.card,
      input: colors.inputBg || colors.surface,
      text: colors.text,
      textSecondary: colors.textSecondary,
      textMuted: colors.textTertiary,
      border: colors.border,
      error: colors.error,
      primary: colors.primary || ACCENT.cyan,
      secondary: colors.secondary || ACCENT.blue,
      glowOrb1: colors.glowOrb1 || 'rgba(6,182,212,0.12)',
      glowOrb2: colors.glowOrb2 || 'rgba(59,130,246,0.10)',
      glowOrb3: colors.glowOrb3 || 'rgba(6,182,212,0.08)',
      // Gradiente de fundo
      bgGradient: colors.bgGradient || false,
      bgGradientColors: colors.bgGradientColors || [colors.background, colors.background],
    }),
    [colors],
  );

  const isLightMode = mode === 'purple' || mode === 'light';
  const isPurpleTheme = mode === 'purple';

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('recent');
  const [filterBy, setFilterBy] = useState<FilterType>('all');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null);
  const swipeRefs = React.useRef<Record<string, Swipeable | null>>({});

  const hasActiveFilters = sortBy !== 'recent' || filterBy !== 'all';

  const handleToggleFavorite = useCallback(async (routine: Routine) => {
    try {
      await database.write(async () => {
        await routine.update((r) => {
          r.isActive = !r.isActive;
        });
      });
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }, []);

  const handleEditRoutine = useCallback(
    (routine: Routine) => {
      router.push(`/routine/create?id=${routine.id}`);
    },
    [router],
  );

  const closeOtherSwipes = useCallback((keepId?: string) => {
    const entries = Object.entries(swipeRefs.current);
    for (const [id, ref] of entries) {
      if (keepId && id === keepId) continue;
      ref?.close();
    }
  }, []);

  const handleDeleteRoutine = useCallback(
    (routine: Routine) => {
      showAppAlert({
        title: t('home.routine.deleteTitle'),
        message: t('home.routine.deleteMessage', { name: routine.name }),
        buttons: [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('common.delete'),
            style: 'destructive',
            onPress: async () => {
              try {
                if (!userId) return;
                await database.write(async () => {
                  const routinesForUser = await database
                    .get<Routine>('routines')
                    .query(Q.where('user_id', userId), Q.where('id', routine.id))
                    .fetch();

                  const routineForUser = routinesForUser[0] as Routine | undefined;
                  if (!routineForUser) return;

                  const routineExercises = await database
                    .get<RoutineExercise>('routine_exercises')
                    .query(Q.where('user_id', userId), Q.where('routine_id', routine.id))
                    .fetch();

                  await database.batch(
                    ...routineExercises.map((m) => m.prepareMarkAsDeleted()),
                    routineForUser.prepareMarkAsDeleted(),
                  );
                });
              } catch (err) {
                reportError(err, {
                  scope: 'home.routine.delete',
                  extra: { routineId: routine.id },
                });
              }
            },
          },
        ],
      });
    },
    [t, userId],
  );

  const filteredRoutines = useMemo(() => {
    let result = [...routines];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (r) => r.name.toLowerCase().includes(query) || r.goal?.toLowerCase().includes(query),
      );
    }

    if (filterBy === 'active' || filterBy === 'favorites') {
      result = result.filter((r) => r.isActive);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created':
          return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
        default:
          return (b.lastUsed?.getTime() || 0) - (a.lastUsed?.getTime() || 0);
      }
    });

    return result;
  }, [routines, searchQuery, sortBy, filterBy]);

  const isFiltered = searchQuery.length > 0 || filterBy !== 'all';

  const renderRightActions = useCallback(
    (routine: Routine) => (
      <RectButton
        style={[styles.swipeDeleteAction, { backgroundColor: TC.card, borderColor: TC.border }]}
        onPress={() => {
          swipeRefs.current[routine.id]?.close();
          setSelectedRoutineId(null);
          handleDeleteRoutine(routine);
        }}
        accessibilityRole="button"
        accessibilityLabel={t('common.delete')}
      >
        <LinearGradient
          colors={[TC.error, TC.error]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.swipeDeleteIcon}
        >
          <MaterialIcons name="delete" size={18} color="#fff" />
        </LinearGradient>
        <Text style={styles.swipeDeleteText}>{t('common.delete')}</Text>
      </RectButton>
    ),
    [TC.card, TC.border, TC.error, handleDeleteRoutine, t],
  );

  const renderRoutineItem = useCallback(
    ({ item: routine, index }: { item: Routine; index: number }) => (
      <Swipeable
        key={routine.id}
        ref={(ref) => {
          swipeRefs.current[routine.id] = ref;
        }}
        overshootRight={false}
        onSwipeableWillOpen={() => {
          closeOtherSwipes(routine.id);
          setSelectedRoutineId(routine.id);
        }}
        onSwipeableWillClose={() => {
          if (selectedRoutineId === routine.id) setSelectedRoutineId(null);
        }}
        renderRightActions={() => renderRightActions(routine)}
      >
        <RoutineCard
          routine={routine}
          index={index}
          danger={selectedRoutineId === routine.id}
          onPress={() => {
            if (selectedRoutineId) {
              closeOtherSwipes();
              setSelectedRoutineId(null);
              return;
            }
            router.push(`/session/${routine.id}`);
          }}
          onLongPress={() => {
            closeOtherSwipes(routine.id);
            setSelectedRoutineId(routine.id);
            swipeRefs.current[routine.id]?.openRight();
          }}
          onEdit={() => handleEditRoutine(routine)}
          onFavorite={() => handleToggleFavorite(routine)}
          themeColors={TC}
          isLightMode={isLightMode}
          isPurpleTheme={isPurpleTheme}
        />
      </Swipeable>
    ),
    [
      TC,
      closeOtherSwipes,
      handleEditRoutine,
      handleToggleFavorite,
      isLightMode,
      isPurpleTheme,
      renderRightActions,
      router,
      selectedRoutineId,
    ],
  );

  // Dynamic styles based on theme
  const dynamicStyles = useMemo(
    () => ({
      container: {
        flex: 1,
        backgroundColor: TC.bg,
      },
      sectionLabel: {
        fontSize: 12,
        fontWeight: '800' as const,
        color: TC.primary, // Usa a cor primária do tema para destaque
        letterSpacing: 1.5,
      },
      routineCountBadge: {
        backgroundColor: TC.primary + '18',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
        justifyContent: 'center' as const,
        alignItems: 'center' as const,
      },
      routineCount: {
        fontSize: 12,
        fontWeight: '800' as const,
        color: TC.primary,
        lineHeight: 14,
      },
    }),
    [TC],
  );

  // Wrapper - com ou sem gradiente
  const BackgroundWrapper = TC.bgGradient ? (
    <LinearGradient
      colors={TC.bgGradientColors as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  ) : null;

  return (
    <View style={dynamicStyles.container}>
      {/* Gradiente de fundo para Purple Edition */}
      {BackgroundWrapper}

      <StatusBar
        barStyle={isLightMode ? 'dark-content' : 'light-content'}
        translucent={false}
        backgroundColor={TC.bg}
      />

      {/* Animated background orbs - estáticos por tema */}
      <GlowOrb color={TC.glowOrb1} size={170} top={-60} right={-85} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={200} bottom={170} left={-105} delay={500} />
      <GlowOrb color={TC.glowOrb3} size={120} top={330} right={-52} delay={1000} />

      <FlatList
        data={filteredRoutines}
        keyExtractor={(routine) => routine.id}
        renderItem={renderRoutineItem}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, { paddingBottom: 120 + insets.bottom }]}
        initialNumToRender={10}
        windowSize={5}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={50}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        onScrollBeginDrag={() => {
          if (selectedRoutineId) {
            closeOtherSwipes();
            setSelectedRoutineId(null);
          }
        }}
        ListHeaderComponent={
          <>
            <Header
              isPro={isPro}
              themeColors={TC}
              isLightMode={isLightMode}
              title={t('home.title')}
            />

            <SearchFilterRow
              searchValue={searchQuery}
              onSearchChange={setSearchQuery}
              onFilterPress={() => setShowFilterModal(true)}
              hasActiveFilters={hasActiveFilters}
              themeColors={TC}
              isLightMode={isLightMode}
              searchPlaceholder={t('home.searchPlaceholder')}
            />

            <QuickActionsSection
              themeColors={TC}
              isLightMode={isLightMode}
              title={t('home.quickActions.title')}
              actions={[
                {
                  icon: 'history',
                  label: t('profile.actions.historyTitle'),
                  route: '/history/history',
                },
                {
                  icon: 'straighten',
                  label: t('profile.actions.measurementsTitle'),
                  route: '/measurements/measurements',
                },
                {
                  icon: 'bar-chart',
                  label: t('profile.actions.analyticsTitle'),
                  route: '/analytics/analytics',
                },
              ]}
            />

            {/* Routines Section */}
            <View style={styles.routinesSection}>
              <View style={styles.sectionHeader}>
                <Text style={dynamicStyles.sectionLabel}>{t('home.section.all')}</Text>
                <View style={dynamicStyles.routineCountBadge}>
                  <Text style={dynamicStyles.routineCount}>{filteredRoutines.length}</Text>
                </View>
              </View>
            </View>
          </>
        }
        ListEmptyComponent={
          <EmptyState
            onPress={() => router.push('/routine/create')}
            isFiltered={isFiltered}
            themeColors={TC}
            isLightMode={isLightMode}
            filteredTitle={t('home.empty.noResults')}
            filteredSubtitle={t('home.empty.tryAnotherSearch')}
            emptyTitle={t('home.empty.startJourney')}
            emptySubtitle={t('home.empty.createFirstRoutine')}
            ctaLabel={t('routine.title.create')}
          />
        }
      />

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        sortBy={sortBy}
        filterBy={filterBy}
        onSortChange={setSortBy}
        onFilterChange={setFilterBy}
        themeColors={TC}
        isLightMode={isLightMode}
        title={t('home.filterSheet.title')}
        sortByLabel={t('home.filterSheet.sortBy')}
        showLabel={t('home.filterSheet.show')}
        sortOptions={[
          { key: 'recent', label: t('home.sort.lastUsed'), icon: 'schedule' },
          { key: 'name', label: t('home.sort.nameAZ'), icon: 'sort-by-alpha' },
          { key: 'created', label: t('home.sort.createdAt'), icon: 'event' },
        ]}
        filterOptions={[
          { key: 'all', label: t('common.all'), icon: 'list' },
          { key: 'active', label: t('home.filter.active'), icon: 'check-circle' },
          { key: 'favorites', label: t('home.filter.favorites'), icon: 'star' },
        ]}
        applyLabel={t('home.filterSheet.apply')}
      />
    </View>
  );
};

// ═══════════════════════════════════════════════════════════════════
// STYLES - Tamanhos maiores e mais espaçamento
// ═══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scroll: {
    paddingHorizontal: 20,
  },

  // Header - Maior
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoContainer: {
    position: 'relative',
  },
  logoGradient: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 24,
    backgroundColor: C.cyan + '15',
    zIndex: -1,
  },
  brandText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.cyan,
    letterSpacing: 2,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: C.text,
  },

  // ═══════════════════════════════════════════════════════════════════
  // PREMIUM PRO BADGE STYLES
  // ═══════════════════════════════════════════════════════════════════
  premiumBadge: {
    position: 'relative',
  },
  premiumGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 20,
    backgroundColor: 'rgba(251,191,36,0.15)',
  },
  premiumContainer: {
    borderRadius: 16,
    padding: 1.5,
  },
  premiumInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20,20,25,0.95)',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 8,
    overflow: 'hidden',
  },
  premiumShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: 'rgba(251,191,36,0.15)',
    transform: [{ skewX: '-20deg' }],
  },
  premiumIconRing: {
    padding: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(251,191,36,0.2)',
  },
  premiumIconBg: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumTextContainer: {
    alignItems: 'flex-start',
  },
  premiumLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: 'rgba(251,191,36,0.6)',
    letterSpacing: 1,
    marginBottom: 1,
  },
  premiumTextGradient: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  premiumText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },

  // ═══════════════════════════════════════════════════════════════════
  // FREE BADGE STYLES
  // ═══════════════════════════════════════════════════════════════════
  freeBadge: {
    backgroundColor: 'rgba(30,30,38,0.9)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  freeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 10,
    gap: 8,
  },
  freeIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  freeTextContainer: {
    alignItems: 'flex-start',
  },
  freeLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 1,
    marginBottom: 1,
  },
  freeText: {
    fontSize: 13,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0.5,
  },
  freeUpgradeHint: {
    marginLeft: 2,
    opacity: 0.5,
  },

  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  devToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: C.border,
  },
  devToggleText: {
    fontSize: 10,
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1,
  },
  devToggleIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.textMuted,
  },
  devToggleIndicatorActive: {
    backgroundColor: C.purple,
  },

  // Search Row - Maior
  searchRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.input,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: C.text,
    padding: 0,
  },
  filterBtn: {
    width: 52,
    height: 52,
    backgroundColor: C.surface,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  filterBtnActive: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.cyan,
    borderWidth: 2,
    borderColor: C.surface,
  },

  // Quick Actions - Maior
  quickSection: {
    marginBottom: 32,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 14,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 20,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  quickActionPressed: {
    backgroundColor: C.card,
    transform: [{ scale: 0.98 }],
  },
  quickActionGlow: {
    marginBottom: 10,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: C.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 4,
  },

  // Section Labels
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1.5,
  },
  routinesSection: {},
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  routineCountBadge: {
    backgroundColor: C.cyan + '18',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  routineCount: {
    fontSize: 12,
    fontWeight: '800',
    color: C.cyan,
    lineHeight: 14,
  },

  // Routines List
  routinesList: {
    gap: 14,
  },

  // Swipe-to-delete
  swipeDeleteAction: {
    width: 104,
    marginLeft: 12,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  swipeDeleteIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  swipeDeleteText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },

  // Card - Maior
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  cardLine: {
    height: 4,
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  cardIconWrapper: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cardIcon: {
    width: 58,
    height: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.text,
    marginBottom: 4,
  },
  cardGoal: {
    fontSize: 14,
    color: C.textSecondary,
    marginBottom: 6,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cardMetaText: {
    fontSize: 12,
    color: C.textMuted,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardActionBtn: {
    padding: 8,
    borderRadius: 12,
  },
  cardActionBtnPressed: {
    backgroundColor: C.border,
  },
  cardArrow: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },

  // Empty State
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: C.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: C.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: C.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  emptyBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  emptyFiltered: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyFilteredText: {
    fontSize: 18,
    fontWeight: '600',
    color: C.textMuted,
    marginTop: 16,
  },
  emptyFilteredSubtext: {
    fontSize: 14,
    color: C.textMuted,
    marginTop: 4,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  modalHandle: {
    width: 44,
    height: 5,
    backgroundColor: C.textMuted + '50',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: C.text,
    textAlign: 'center',
    marginBottom: 28,
  },
  modalSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: C.textMuted,
    letterSpacing: 1.5,
    marginBottom: 14,
    marginTop: 12,
  },
  modalOptions: {
    gap: 10,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: C.card,
    borderRadius: 14,
    gap: 14,
  },
  modalOptionActive: {
    backgroundColor: C.cyan + '15',
    borderWidth: 1.5,
    borderColor: C.cyan + '30',
  },
  modalOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOptionIconActive: {
    backgroundColor: C.cyan + '20',
  },
  modalOptionText: {
    flex: 1,
    fontSize: 16,
    color: C.textSecondary,
  },
  modalOptionTextActive: {
    color: C.text,
    fontWeight: '600',
  },
  modalCloseBtn: {
    marginTop: 28,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalCloseBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});

// ═══════════════════════════════════════════════════════════════════
// WATERMELONDB
// ═══════════════════════════════════════════════════════════════════
const enhance = withObservables(['userId'], ({ userId }: { userId: string }) => ({
  routines: database.collections
    .get<Routine>('routines')
    .query(Q.where('user_id', userId), Q.sortBy('last_used', Q.desc)),
}));

const HomeScreenEnhanced = enhance(HomeScreen as any);

export default function HomeScreenWrapper(props: any) {
  const { session } = useAuth();
  const userId = session?.user?.id ?? '__none__';
  return <HomeScreenEnhanced {...props} userId={userId} />;
}
