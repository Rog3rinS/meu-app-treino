import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import ViewShot from 'react-native-view-shot';
import { EXERCISE_CATALOG, getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { usePreferences } from '../../src/services/preferences';
import { setIsPro, useIsPro } from '../../src/services/pro';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import {
  classifyStrength,
  estimate1RM_Epley,
  getStrengthBenchmarksKg,
} from '../../src/utils/strengthClassifier';
import { StrengthSex } from '../../src/utils/strengthStandards';
import { kgToLb, unitSuffixWeight, weightDisplayFromKg } from '../../src/utils/units';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function round1(n: number) {
  return Math.round(n * 10) / 10;
}

const LEVEL_EMOJI: Record<string, string> = {
  Elite: '🔥',
  Avançado: '💪',
  Intermediário: '📈',
  Novato: '🌱',
  Iniciante: '🎯',
  Advanced: '💪',
  Intermediate: '📈',
  Novice: '🌱',
  Beginner: '🎯',
};

const CARD_THEMES = [
  { id: 'neon', gradients: ['#0D0D0D', '#1A1A2E'], accent: '#00F5D4', label: 'Neon' },
  { id: 'sunset', gradients: ['#2D1B4E', '#4A1942'], accent: '#FF6B6B', label: 'Sunset' },
  { id: 'ocean', gradients: ['#0A192F', '#112240'], accent: '#64FFDA', label: 'Ocean' },
  { id: 'fire', gradients: ['#1A0A0A', '#2D1010'], accent: '#FF5722', label: 'Fire' },
];

// ═══════════════════════════════════════════════════════════════════
// ANIMATED GLOW ORB
// ═══════════════════════════════════════════════════════════════════
const GlowOrb = ({ color, size, top, left, right, bottom, delay = 0 }: any) => {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: 8000 + delay * 2,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => {
    const opacity = 0.5 + progress.value * 0.3;
    const scale = 1 + progress.value * 0.08;
    return { opacity, transform: [{ scale }] };
  });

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

// Achievement ring component
function AchievementRing({
  percent,
  color,
  size = 80,
}: {
  percent: number;
  color: string;
  size?: number;
}) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - percent / 100);

  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color + '20'}
        strokeWidth={8}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}

export default function ShareCardsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const { t, locale } = useI18n();
  const isPro = useIsPro();
  const prefs = usePreferences();
  const sex: StrengthSex = prefs.sex === 'female' ? 'female' : 'male';

  const unitUpper = unitSuffixWeight(prefs.units).toUpperCase();
  const volumeDisplay = (valueKg: number) =>
    prefs.units === 'imperial' ? kgToLb(valueKg) : valueKg;

  const shotRef = useRef<any>(null);

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalSets: 0,
    totalVolume: 0,
    avgSetsPerWorkout: 0,
    mostActiveDays: [] as string[],
    topExerciseId: '',
    topExerciseSets: 0,
    uniqueExercises: 0,
    musclesWorked: 0,
    bestStreak: 0,
    impressive: null as null | {
      exerciseId: string;
      oneRmKg: number;
      level: string;
      percent: number;
      colorHex: string;
      avgKg?: number;
      deltaPct?: number;
    },
  });
  const [cardTheme, setCardTheme] = useState(CARD_THEMES[0]);

  // Pulsing animation
  const pulseValue = useSharedValue(1);
  useEffect(() => {
    pulseValue.value = withRepeat(withTiming(1.05, { duration: 1500 }), -1, true);
  }, [pulseValue]);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseValue.value }] }));

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const userId = requireUserId();
        const [sessions, sets, routineExercises] = await Promise.all([
          database.get('workout_sessions').query(whereUserId(userId)).fetch(),
          database.get('performed_sets').query(whereUserId(userId)).fetch(),
          database.get('routine_exercises').query(whereUserId(userId)).fetch(),
        ]);

        const routineExerciseIdToExerciseId: Record<string, string> = {};
        (routineExercises as any[]).forEach((re: any) => {
          const raw = re?._raw || re;
          routineExerciseIdToExerciseId[String(re.id)] = String(
            re.exerciseName ?? raw.exercise_name ?? '',
          ).trim();
        });

        const sessionsArray = sessions as any[];
        const setsArray = sets as any[];
        const totalWorkouts = sessionsArray.length;

        // Process sets
        const counts: Record<string, number> = {};
        let totalVolume = 0;
        let totalSetsCount = 0;
        let bestOneRm = 0;
        let bestEx = '';
        const musclesSet = new Set<string>();
        const exercisesSet = new Set<string>();
        const dayCount: Record<string, number> = {};

        for (const s of setsArray) {
          const raw = (s as any)._raw || s;
          const isDone = (s as any).isDone ?? raw.is_done;
          if (isDone === false) continue;

          const exerciseRaw = String((s as any).exerciseName ?? raw.exercise_name ?? '').trim();
          if (!exerciseRaw) continue;
          const exerciseId = routineExerciseIdToExerciseId[exerciseRaw] || exerciseRaw;
          if (!exerciseId) continue;

          totalSetsCount++;
          exercisesSet.add(exerciseId);
          counts[exerciseId] = (counts[exerciseId] ?? 0) + 1;

          const found = EXERCISE_CATALOG.find((e) => e.id === exerciseId);
          if (found?.muscleId) musclesSet.add(found.muscleId);

          const w = Number((s as any).weightKg ?? raw.weight_kg ?? 0);
          const r = Number((s as any).repsCount ?? raw.reps_count ?? 1);
          if (Number.isFinite(w) && w > 0 && Number.isFinite(r)) {
            totalVolume += w * r;
            const oneRm = estimate1RM_Epley(w, r);
            if (oneRm > bestOneRm) {
              bestOneRm = oneRm;
              bestEx = exerciseId;
            }
          }

          // Day tracking
          const createdAt = (s as any).createdAt ?? raw.created_at;
          if (createdAt) {
            const d = new Date(createdAt);
            const dayName = d.toLocaleDateString(locale, { weekday: 'short' });
            dayCount[dayName] = (dayCount[dayName] ?? 0) + 1;
          }
        }

        // Calculate streak
        const sortedDates = sessionsArray
          .map((s) => {
            const raw = (s as any)._raw || s;
            return new Date(
              (s as any).startedAt ?? raw.started_at ?? raw.created_at,
            ).toDateString();
          })
          .filter((v, i, a) => a.indexOf(v) === i)
          .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

        let bestStreak = 0;
        let currentStreak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
          const prev = new Date(sortedDates[i - 1]);
          const curr = new Date(sortedDates[i]);
          const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
          if (diff <= 2) currentStreak++;
          else {
            bestStreak = Math.max(bestStreak, currentStreak);
            currentStreak = 1;
          }
        }
        bestStreak = Math.max(bestStreak, currentStreak);

        const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        const mostActiveDays = Object.entries(dayCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .map((d) => d[0]);

        let impressive: typeof stats.impressive = null;
        if (bestEx && bestOneRm > 0) {
          const c = classifyStrength({ exerciseId: bestEx, liftedWeightKg: bestOneRm, sex });
          const bm = getStrengthBenchmarksKg({ exerciseId: bestEx, sex });
          const avgKg = bm?.intermediateKg && bm.intermediateKg > 0 ? bm.intermediateKg : undefined;
          const deltaPct = avgKg ? Math.round(((bestOneRm - avgKg) / avgKg) * 100) : undefined;
          impressive = {
            exerciseId: bestEx,
            oneRmKg: bestOneRm,
            level: c.level,
            percent: c.percent,
            colorHex: c.colorHex,
            avgKg,
            deltaPct,
          };
        }

        setStats({
          totalWorkouts,
          totalSets: totalSetsCount,
          totalVolume,
          avgSetsPerWorkout: totalWorkouts > 0 ? Math.round(totalSetsCount / totalWorkouts) : 0,
          mostActiveDays,
          topExerciseId: top?.[0] ?? '',
          topExerciseSets: top?.[1] ?? 0,
          uniqueExercises: exercisesSet.size,
          musclesWorked: musclesSet.size,
          bestStreak,
          impressive,
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [sex, locale, stats]);

  const year = useMemo(() => new Date().getFullYear(), []);
  const topExerciseLabel = useMemo(
    () => (stats.topExerciseId ? getExerciseName(t, stats.topExerciseId) : '—'),
    [t, stats.topExerciseId],
  );
  const impressiveLabel = useMemo(
    () => (stats.impressive?.exerciseId ? getExerciseName(t, stats.impressive.exerciseId) : '—'),
    [t, stats.impressive?.exerciseId],
  );

  const onShare = async () => {
    if (!isPro) {
      showAppAlert({ title: t('pro.lockTitle'), message: t('pro.lockMsg') });
      return;
    }
    try {
      const uri = await shotRef.current?.capture?.();
      if (!uri) return;
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        showAppAlert({ title: t('common.error'), message: t('pro.share.unavailable') });
        return;
      }
      await Sharing.shareAsync(uri);
    } catch (e) {
      console.error(e);
      showAppAlert({ title: t('common.error'), message: t('pro.share.failed') });
    }
  };

  const insets = useSafeAreaInsets();
  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    border: colors.border,
    primary: theme.accent.color,
    glowOrb1: colors.glowOrb1 || 'rgba(6,182,212,0.12)',
    glowOrb2: colors.glowOrb2 || 'rgba(59,130,246,0.10)',
  };

  return (
    <View style={{ flex: 1, backgroundColor: TC.bg, overflow: 'hidden' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={TC.bg}
      />

      {/* GLOW ORBS */}
      <GlowOrb color={TC.glowOrb1} size={220} top={-60} right={-80} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={260} bottom={200} left={-100} delay={500} />

      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={{
          paddingHorizontal: SPACING.lg,
          paddingTop: insets.top + 8,
          paddingBottom: SPACING.md,
          flexDirection: 'row',
          alignItems: 'center',
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/pro'))}
          style={{
            width: 40,
            height: 40,
            borderRadius: RADIUS.md,
            backgroundColor: TC.surface,
            alignItems: 'center',
            justifyContent: 'center',
            ...SHADOWS.sm,
          }}
        >
          <MaterialIcons name="arrow-back" size={22} color={TC.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text
            style={{
              color: TC.text,
              fontFamily: 'Poppins_700Bold',
              fontSize: 20,
              letterSpacing: -0.3,
            }}
          >
            {t('pro.shareCards.title', { year })}
          </Text>
          <Animated.View entering={FadeIn.delay(200)}>
            <LinearGradient
              colors={[TC.primary, TC.primary + '80']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ height: 3, width: 40, borderRadius: 2, marginTop: 4 }}
            />
          </Animated.View>
        </View>
        <TouchableOpacity
          onPress={onShare}
          activeOpacity={0.85}
          style={{
            width: 40,
            height: 40,
            borderRadius: RADIUS.md,
            backgroundColor: TC.surface,
            alignItems: 'center',
            justifyContent: 'center',
            ...SHADOWS.sm,
          }}
        >
          <MaterialIcons name="share" size={20} color={isPro ? TC.primary : TC.textSecondary} />
        </TouchableOpacity>
      </Animated.View>

      {!isPro && (
        <View style={{ paddingHorizontal: SPACING.lg, marginBottom: SPACING.md }}>
          <LinearGradient
            colors={[theme.accent.color + '20', colors.card]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: RADIUS.lg,
              borderWidth: 1,
              borderColor: theme.accent.color + '40',
              padding: SPACING.lg,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <MaterialIcons name="lock" size={20} color={theme.accent.color} />
              <Text
                style={{
                  color: colors.text,
                  fontFamily: 'Poppins_700Bold',
                  fontSize: 15,
                  marginLeft: 8,
                }}
              >
                {t('pro.lockTitle')}
              </Text>
            </View>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: 'Poppins_400Regular',
                fontSize: 13,
              }}
            >
              {t('pro.lockMsg')}
            </Text>
            {__DEV__ ? (
              <TouchableOpacity
                onPress={() => setIsPro(true)}
                activeOpacity={0.85}
                style={{
                  marginTop: SPACING.md,
                  backgroundColor: theme.accent.color,
                  borderRadius: RADIUS.md,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#000', fontFamily: 'Poppins_700Bold', fontSize: 14 }}>
                  {t('pro.activateDev')}
                </Text>
              </TouchableOpacity>
            ) : null}
          </LinearGradient>
        </View>
      )}

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme selector */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.lg }}>
          {CARD_THEMES.map((th) => {
            const active = cardTheme.id === th.id;
            return (
              <TouchableOpacity
                key={th.id}
                onPress={() => setCardTheme(th)}
                activeOpacity={0.85}
                style={{ flex: 1 }}
              >
                <LinearGradient
                  colors={th.gradients as [string, string]}
                  style={{
                    borderRadius: RADIUS.md,
                    padding: 10,
                    alignItems: 'center',
                    borderWidth: 2,
                    borderColor: active ? th.accent : 'transparent',
                  }}
                >
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: th.accent,
                      marginBottom: 4,
                    }}
                  />
                  <Text style={{ color: '#fff', fontFamily: 'Poppins_600SemiBold', fontSize: 10 }}>
                    {th.label}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Share card */}
        <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }}>
          <LinearGradient
            colors={cardTheme.gradients as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ borderRadius: RADIUS.xl, overflow: 'hidden' }}
          >
            {/* Glowing top line */}
            <LinearGradient
              colors={[cardTheme.accent, cardTheme.accent + '60']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ height: 4 }}
            />

            <View style={{ padding: SPACING.xl }}>
              {/* Header */}
              <View
                style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xl }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      letterSpacing: 3,
                      fontSize: 10,
                    }}
                  >
                    NEVER DROP
                  </Text>
                  <Text
                    style={{
                      color: '#fff',
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 24,
                      marginTop: 4,
                    }}
                  >
                    Review {year}
                  </Text>
                </View>
                <Animated.View style={pulseStyle}>
                  <AchievementRing
                    percent={Math.min(100, stats.totalWorkouts)}
                    color={cardTheme.accent}
                    size={70}
                  />
                  <View
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 18 }}>
                      {stats.totalWorkouts}
                    </Text>
                    <Text
                      style={{
                        color: cardTheme.accent,
                        fontFamily: 'Poppins_600SemiBold',
                        fontSize: 8,
                      }}
                    >
                      {t('pro.shareCards.ringWorkouts')}
                    </Text>
                  </View>
                </Animated.View>
              </View>

              {/* Stats grid */}
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.md }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderRadius: RADIUS.lg,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 9,
                      letterSpacing: 1.5,
                    }}
                  >
                    {t('pro.shareCards.statTotalSets')}
                  </Text>
                  <Text
                    style={{
                      color: '#fff',
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 28,
                      marginTop: 4,
                      letterSpacing: -1,
                    }}
                  >
                    {loading ? '—' : stats.totalSets.toLocaleString()}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderRadius: RADIUS.lg,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 9,
                      letterSpacing: 1.5,
                    }}
                  >
                    {t('pro.shareCards.statVolumeLabel', { unit: unitUpper })}
                  </Text>
                  <Text
                    style={{
                      color: '#fff',
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 28,
                      marginTop: 4,
                      letterSpacing: -1,
                    }}
                  >
                    {loading
                      ? '—'
                      : Math.round(volumeDisplay(stats.totalVolume) / 1000).toLocaleString()}
                    k
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10, marginBottom: SPACING.lg }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderRadius: RADIUS.lg,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 9,
                      letterSpacing: 1.5,
                    }}
                  >
                    {t('pro.shareCards.statExercises')}
                  </Text>
                  <Text
                    style={{
                      color: '#fff',
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 24,
                      marginTop: 4,
                    }}
                  >
                    {stats.uniqueExercises}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderRadius: RADIUS.lg,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 9,
                      letterSpacing: 1.5,
                    }}
                  >
                    {t('pro.shareCards.statBestStreak')}
                  </Text>
                  <Text
                    style={{
                      color: '#fff',
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 24,
                      marginTop: 4,
                    }}
                  >
                    {t('pro.shareCards.days', { count: stats.bestStreak })}
                  </Text>
                </View>
              </View>

              {/* Top exercise */}
              <View
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  borderRadius: RADIUS.lg,
                  padding: 16,
                  marginBottom: SPACING.md,
                  borderWidth: 1,
                  borderColor: cardTheme.accent + '30',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ fontSize: 20, marginRight: 10 }}>⭐</Text>
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 10,
                      letterSpacing: 1.5,
                    }}
                  >
                    {t('pro.shareCards.favoriteTitle')}
                  </Text>
                </View>
                <Text
                  style={{ color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 18 }}
                  numberOfLines={1}
                >
                  {loading ? '—' : topExerciseLabel}
                </Text>
                <Text
                  style={{
                    color: 'rgba(255,255,255,0.6)',
                    fontFamily: 'Poppins_600SemiBold',
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  {t('pro.shareCards.setsDone', { count: stats.topExerciseSets })}
                </Text>
              </View>

              {/* Impressive lift */}
              {stats.impressive && (
                <View style={{ borderRadius: RADIUS.lg, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={[stats.impressive.colorHex + '30', 'rgba(255,255,255,0.05)']}
                    style={{
                      padding: 16,
                      borderWidth: 1,
                      borderColor: stats.impressive.colorHex + '50',
                      borderRadius: RADIUS.lg,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 20, marginRight: 10 }}>
                        {LEVEL_EMOJI[stats.impressive.level] || '💪'}
                      </Text>
                      <Text
                        style={{
                          color: stats.impressive.colorHex,
                          fontFamily: 'Poppins_700Bold',
                          fontSize: 10,
                          letterSpacing: 1.5,
                        }}
                      >
                        {t('pro.shareCards.impressiveTitle')}
                      </Text>
                    </View>
                    <Text
                      style={{ color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 16 }}
                      numberOfLines={1}
                    >
                      {impressiveLabel}
                    </Text>
                    <Text
                      style={{
                        color: '#fff',
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 32,
                        marginTop: 8,
                        letterSpacing: -1,
                      }}
                    >
                      {t('pro.shareCards.impressiveOneRm', {
                        value: Math.round(
                          weightDisplayFromKg(stats.impressive.oneRmKg, prefs.units),
                        ),
                        unit: unitUpper,
                      })}
                    </Text>
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 }}
                    >
                      <View
                        style={{
                          backgroundColor: stats.impressive.colorHex + '30',
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: RADIUS.full,
                        }}
                      >
                        <Text
                          style={{
                            color: stats.impressive.colorHex,
                            fontFamily: 'Poppins_700Bold',
                            fontSize: 11,
                          }}
                        >
                          {stats.impressive.level}
                        </Text>
                      </View>
                      <Text
                        style={{
                          color: 'rgba(255,255,255,0.7)',
                          fontFamily: 'Poppins_600SemiBold',
                          fontSize: 11,
                        }}
                      >
                        {t('pro.shareCards.impressivePotential', { pct: stats.impressive.percent })}
                      </Text>
                      {stats.impressive.deltaPct !== undefined && (
                        <Text
                          style={{
                            color: stats.impressive.deltaPct >= 0 ? '#22C55E' : '#EF4444',
                            fontFamily: 'Poppins_700Bold',
                            fontSize: 11,
                          }}
                        >
                          {t('pro.shareCards.impressiveVsAvg', {
                            pct: `${stats.impressive.deltaPct >= 0 ? '+' : ''}${
                              stats.impressive.deltaPct
                            }`,
                          })}
                        </Text>
                      )}
                    </View>
                  </LinearGradient>
                </View>
              )}

              {/* Footer */}
              <View
                style={{
                  marginTop: SPACING.lg,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View>
                  <Text
                    style={{
                      color: 'rgba(255,255,255,0.4)',
                      fontFamily: 'Poppins_400Regular',
                      fontSize: 10,
                    }}
                  >
                    {t('pro.shareCards.generatedOn', {
                      date: new Date().toLocaleDateString(locale),
                    })}
                  </Text>
                  <Text
                    style={{
                      color: cardTheme.accent,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 12,
                      marginTop: 2,
                    }}
                  >
                    neverdrop.app
                  </Text>
                </View>
                {stats.mostActiveDays.length > 0 && (
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text
                      style={{
                        color: 'rgba(255,255,255,0.4)',
                        fontFamily: 'Poppins_400Regular',
                        fontSize: 10,
                      }}
                    >
                      {t('pro.shareCards.mostActiveDays')}
                    </Text>
                    <Text
                      style={{
                        color: '#fff',
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {stats.mostActiveDays.join(' & ')}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </LinearGradient>
        </ViewShot>

        {/* Quick stats below card */}
        <Animated.View
          entering={FadeInUp.delay(200).duration(400)}
          style={{ marginTop: SPACING.lg }}
        >
          <View
            style={[
              {
                backgroundColor: colors.card,
                borderRadius: RADIUS.xl,
                borderWidth: 1,
                borderColor: colors.borderSubtle ?? colors.border,
                padding: SPACING.lg,
              },
              theme.mode === 'light' ? SHADOWS.sm : undefined,
            ]}
          >
            <Text
              style={{
                color: colors.text,
                fontFamily: 'Poppins_700Bold',
                fontSize: 15,
                marginBottom: 12,
              }}
            >
              {t('pro.shareCards.extraStatsTitle')}
            </Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: colors.borderSubtle ?? colors.border,
              }}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 13,
                }}
              >
                {t('pro.shareCards.avgSetsPerWorkout')}
              </Text>
              <Text style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 13 }}>
                {stats.avgSetsPerWorkout}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: colors.borderSubtle ?? colors.border,
              }}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 13,
                }}
              >
                {t('pro.shareCards.musclesWorked')}
              </Text>
              <Text style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 13 }}>
                {stats.musclesWorked}
              </Text>
            </View>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 13,
                }}
              >
                {t('pro.shareCards.totalVolumeLifted')}
              </Text>
              <Text style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 13 }}>
                {Math.round(volumeDisplay(stats.totalVolume)).toLocaleString()}{' '}
                {unitSuffixWeight(prefs.units)}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Share button */}
        <TouchableOpacity onPress={onShare} activeOpacity={0.85} style={{ marginTop: SPACING.lg }}>
          <LinearGradient
            colors={
              isPro ? [cardTheme.accent, cardTheme.accent + 'CC'] : [colors.card, colors.card]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              {
                borderRadius: RADIUS.lg,
                paddingVertical: 16,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: isPro ? cardTheme.accent : colors.borderSubtle ?? colors.border,
              },
              theme.mode === 'light' && !isPro ? SHADOWS.sm : undefined,
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialIcons name="share" size={20} color={isPro ? '#000' : colors.textSecondary} />
              <Text
                style={{
                  color: isPro ? '#000' : colors.textSecondary,
                  fontFamily: 'Poppins_700Bold',
                  fontSize: 15,
                  marginLeft: 8,
                }}
              >
                {t('pro.shareCards.shareButton')}
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <Text
          style={{
            color: colors.textTertiary ?? colors.textSecondary,
            fontFamily: 'Poppins_400Regular',
            fontSize: 11,
            marginTop: SPACING.md,
            textAlign: 'center',
          }}
        >
          {t('pro.shareCards.hint')}
        </Text>
      </ScrollView>
    </View>
  );
}
