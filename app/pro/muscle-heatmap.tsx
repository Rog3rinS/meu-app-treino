import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { EXERCISE_CATALOG, getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import BodyMeasurement from '../../src/db/models/BodyMeasurement';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { usePreferences } from '../../src/services/preferences';
import { setIsPro, useIsPro } from '../../src/services/pro';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import {
  classifyStrength,
  estimate1RM_Epley,
  getStrengthBenchmarksKg,
} from '../../src/utils/strengthClassifier';
import { StrengthSex } from '../../src/utils/strengthStandards';
import { unitSuffixWeight, weightDisplayFromKg } from '../../src/utils/units';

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
  }, [delay, progress]);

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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type MuscleId = string;

function toDate(value: any): Date {
  if (!value) return new Date(0);
  if (value instanceof Date) return value;
  if (typeof value === 'number') return value < 1e12 ? new Date(value * 1000) : new Date(value);
  if (typeof value === 'string') {
    const n = Number(value);
    if (!isNaN(n)) return n < 1e12 ? new Date(n * 1000) : new Date(n);
    const parsed = Date.parse(value);
    if (!isNaN(parsed)) return new Date(parsed);
  }
  return new Date(value);
}

function resolveMuscleId(exerciseNameOrId: string | undefined | null): MuscleId {
  const input = String(exerciseNameOrId || '').trim();
  if (!input) return 'general';

  const raw =
    input.includes('.') &&
    (input.startsWith('exercise.') ||
      input.startsWith('exercises.') ||
      input.startsWith('workout.'))
      ? input.split('.').pop() || input
      : input;

  const found = EXERCISE_CATALOG.find((e) => e.id === raw);
  return found?.muscleId ?? 'general';
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

const LEVEL_EMOJI: Record<string, string> = {
  Elite: '🔥',
  Avançado: '💪',
  Intermediário: '📈',
  Novato: '🌱',
  Iniciante: '🎯',
  Zero: '—',
};

const gamifiedLevel = (level: string) => {
  if (level === 'Elite') return 'Extremamente forte';
  if (level === 'Avançado') return 'Forte';
  if (level === 'Intermediário') return 'Acima da média';
  if (level === 'Novato') return 'Em evolução';
  if (level === 'Iniciante') return 'Começando';
  return 'Sem dados';
};

// Radial strength chart component
function StrengthRadar({
  data,
  colors,
  accent,
}: {
  data: { label: string; percent: number; colorHex: string }[];
  colors: any;
  accent: string;
}) {
  const size = SCREEN_WIDTH - SPACING.lg * 2 - 20;
  const center = size / 2;
  const maxRadius = size / 2 - 36;
  const angleStep = (2 * Math.PI) / data.length;

  // Build polygon path
  const points = data.map((d, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const r = (d.percent / 100) * maxRadius;
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
  });
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <Svg width={size} height={size}>
      {/* Background circles */}
      {[0.25, 0.5, 0.75, 1].map((r, i) => (
        <Circle
          key={i}
          cx={center}
          cy={center}
          r={maxRadius * r}
          fill="none"
          stroke={colors.borderSubtle ?? colors.border}
          strokeWidth={1}
          strokeDasharray="4,4"
          opacity={0.6}
        />
      ))}

      {/* Filled polygon */}
      <Path d={pathD} fill={accent + '20'} stroke={accent} strokeWidth={2} />

      {/* Data points */}
      {data.map((d, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const r = (d.percent / 100) * maxRadius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        const labelR = maxRadius + 24;
        const labelX = center + labelR * Math.cos(angle);
        const labelY = center + labelR * Math.sin(angle);

        return (
          <G key={i}>
            <Circle cx={x} cy={y} r={6} fill={d.colorHex || accent} />
            <Circle cx={x} cy={y} r={3} fill="#fff" />
            <SvgText
              x={labelX}
              y={labelY}
              fill={colors.textSecondary}
              fontSize={9}
              fontWeight="600"
              textAnchor="middle"
              alignmentBaseline="middle"
            >
              {d.label.length > 7 ? d.label.slice(0, 6) + '.' : d.label}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

export default function MuscleHeatmapScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const { t } = useI18n();
  const isPro = useIsPro();
  const prefs = usePreferences();
  const unitSuffix = unitSuffixWeight(prefs.units);
  const weightLabel = (valueKg: number) =>
    `${Math.round(weightDisplayFromKg(valueKg, prefs.units))} ${unitSuffix}`;

  const [byMuscle, setByMuscle] = useState<
    Record<
      MuscleId,
      { level: string; colorHex: string; percent: number; oneRmKg?: number; exerciseId?: string }
    >
  >({});
  const [bestOverall, setBestOverall] = useState<any>(null);
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [bodyWeightKg, setBodyWeightKg] = useState<number | undefined>(undefined);
  const sex: StrengthSex = prefs.sex === 'female' ? 'female' : 'male';

  const [bestByExercise, setBestByExercise] = useState<Record<string, { oneRmKg: number }>>({});
  const [compareExerciseId, setCompareExerciseId] = useState<string>(EXERCISE_CATALOG[0]?.id ?? '');
  const [exercisePickerOpen, setExercisePickerOpen] = useState(false);
  const [exerciseQuery, setExerciseQuery] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const userId = requireUserId();
        const [sets, routineExercises] = await Promise.all([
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

        try {
          const ms = await database
            .get<BodyMeasurement>('body_measurements')
            .query(whereUserId(userId))
            .fetch();
          const latest = ms
            .slice()
            .sort((a, b) => (b.measuredAt?.getTime?.() ?? 0) - (a.measuredAt?.getTime?.() ?? 0))[0];
          const w = Number((latest as any)?.weight ?? 0);
          if (Number.isFinite(w) && w > 0) setBodyWeightKg(w);
        } catch {}

        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);

        const bestByExerciseLocal: Record<string, { oneRm: number; reps: number }> = {};
        for (const s of sets as any[]) {
          const raw = (s as any)._raw || s;
          const when = toDate((s as any).createdAt ?? raw.created_at ?? raw.updated_at);
          if (when < cutoff) continue;

          const isDone = (s as any).isDone ?? raw.is_done;
          if (isDone === false) continue;

          const exRaw = String((s as any).exerciseName ?? raw.exercise_name ?? '').trim();
          if (!exRaw) continue;
          const ex = routineExerciseIdToExerciseId[exRaw] || exRaw;
          if (!ex) continue;

          const w = Number((s as any).weightKg ?? raw.weight_kg ?? 0);
          const reps = Number((s as any).repsCount ?? raw.reps_count ?? 1);
          if (!Number.isFinite(w) || w <= 0) continue;

          const oneRm = estimate1RM_Epley(w, reps);
          const prev = bestByExerciseLocal[ex]?.oneRm ?? 0;
          if (oneRm > prev) bestByExerciseLocal[ex] = { oneRm, reps };
        }

        const nextByMuscle: Record<
          string,
          {
            level: string;
            colorHex: string;
            percent: number;
            oneRmKg?: number;
            exerciseId?: string;
          }
        > = {};
        let nextBestOverall: any = null;

        const compactByExercise: Record<string, { oneRmKg: number }> = {};

        for (const [exerciseId, data] of Object.entries(bestByExerciseLocal)) {
          const muscleId = resolveMuscleId(exerciseId);
          if (!muscleId || muscleId === 'general') continue;

          compactByExercise[exerciseId] = { oneRmKg: data.oneRm };

          const c = classifyStrength({ exerciseId, liftedWeightKg: data.oneRm, bodyWeightKg, sex });
          const bm = getStrengthBenchmarksKg({ exerciseId, sex, bodyWeightKg });
          const avgKg = bm?.intermediateKg && bm.intermediateKg > 0 ? bm.intermediateKg : undefined;
          const deltaPct = avgKg ? Math.round(((data.oneRm - avgKg) / avgKg) * 100) : undefined;

          const candidate = {
            exerciseId,
            oneRmKg: data.oneRm,
            level: c.level,
            percent: c.percent,
            colorHex: c.colorHex,
            averageKg: avgKg,
            deltaVsAvgPct: deltaPct,
          };

          if (
            !nextBestOverall ||
            candidate.percent > nextBestOverall.percent ||
            (candidate.percent === nextBestOverall.percent &&
              candidate.oneRmKg > nextBestOverall.oneRmKg)
          ) {
            nextBestOverall = candidate;
          }

          const current = nextByMuscle[muscleId];
          if (!current || c.percent > current.percent) {
            nextByMuscle[muscleId] = { ...c, oneRmKg: data.oneRm, exerciseId };
          }
        }

        setBestByExercise(compactByExercise);
        setCompareExerciseId(
          (prev) => prev || nextBestOverall?.exerciseId || EXERCISE_CATALOG[0]?.id || '',
        );
        setByMuscle(nextByMuscle);
        setBestOverall(nextBestOverall);
      } catch (e) {
        console.error(e);
        setByMuscle({});
        setBestOverall(null);
        setBestByExercise({});
      }
    })();
  }, [days, sex, bodyWeightKg]);

  const muscles = useMemo(
    () =>
      Array.from(new Set(EXERCISE_CATALOG.map((e) => e.muscleId))).filter((m) => m !== 'general'),
    [],
  );
  const radarData = useMemo(
    () =>
      muscles.map((m) => ({
        label: t(`muscle.${m}`),
        percent: byMuscle[m]?.percent ?? 0,
        colorHex: byMuscle[m]?.colorHex ?? colors.border,
      })),
    [muscles, byMuscle, t, colors.border],
  );

  const compareLabel = useMemo(() => getExerciseName(t, compareExerciseId), [t, compareExerciseId]);
  const compareStats = useMemo(() => {
    const oneRmKg = bestByExercise[compareExerciseId]?.oneRmKg ?? 0;
    if (!oneRmKg) return null;
    const classification = classifyStrength({
      exerciseId: compareExerciseId,
      liftedWeightKg: oneRmKg,
      bodyWeightKg,
      sex,
    });
    const bm = getStrengthBenchmarksKg({ exerciseId: compareExerciseId, sex, bodyWeightKg });
    const avgKg = bm?.intermediateKg && bm.intermediateKg > 0 ? bm.intermediateKg : undefined;
    const deltaPct = avgKg ? Math.round(((oneRmKg - avgKg) / avgKg) * 100) : undefined;
    return { oneRmKg, classification, averageKg: avgKg, deltaVsAvgPct: deltaPct };
  }, [bestByExercise, compareExerciseId, bodyWeightKg, sex]);

  const filteredExercises = useMemo(() => {
    const q = exerciseQuery.trim().toLowerCase();
    if (!q) return EXERCISE_CATALOG;
    return EXERCISE_CATALOG.filter((e) => {
      const name = getExerciseName(t, e.id).toLowerCase();
      return name.includes(q) || e.id.toLowerCase().includes(q);
    });
  }, [exerciseQuery, t]);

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
            {t('pro.muscleHeatmap.title')}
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
        <View style={{ width: 40 }} />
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
        {/* Period selector */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: SPACING.lg }}>
          {[7, 30, 90].map((d) => {
            const active = days === d;
            return (
              <TouchableOpacity
                key={String(d)}
                onPress={() => setDays(d as any)}
                activeOpacity={0.85}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: RADIUS.lg,
                  backgroundColor: active ? theme.accent.color : colors.card,
                  borderWidth: 1,
                  borderColor: active ? theme.accent.color : colors.borderSubtle ?? colors.border,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: active ? '#000' : colors.text,
                    fontFamily: 'Poppins_700Bold',
                    fontSize: 13,
                  }}
                >
                  {d} dias
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Compare exercise */}
        <Animated.View entering={FadeInUp.delay(90).duration(350)}>
          <TouchableOpacity
            onPress={() => {
              setExerciseQuery('');
              setExercisePickerOpen(true);
            }}
            activeOpacity={0.85}
            style={[
              {
                backgroundColor: colors.card,
                borderRadius: RADIUS.lg,
                borderWidth: 1,
                borderColor: colors.borderSubtle ?? colors.border,
                padding: SPACING.md,
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: SPACING.md,
              },
              theme.mode === 'light' ? SHADOWS.sm : undefined,
            ]}
          >
            <LinearGradient
              colors={[theme.accent.color + '30', theme.accent.color + '10']}
              style={{
                width: 44,
                height: 44,
                borderRadius: RADIUS.md,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialIcons name="fitness-center" size={22} color={theme.accent.color} />
            </LinearGradient>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text
                style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 15 }}
                numberOfLines={1}
              >
                {compareLabel}
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                {t('pro.muscleHeatmap.compareHint')}
              </Text>
            </View>
            <MaterialIcons name="expand-more" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          {compareStats ? (
            <View
              style={[
                {
                  backgroundColor: colors.card,
                  borderRadius: RADIUS.xl,
                  borderWidth: 1,
                  borderColor: colors.borderSubtle ?? colors.border,
                  padding: SPACING.lg,
                  marginBottom: SPACING.lg,
                },
                theme.mode === 'light' ? SHADOWS.sm : undefined,
              ]}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_700Bold',
                  fontSize: 10,
                  letterSpacing: 1.2,
                }}
              >
                {t('pro.muscleHeatmap.compareTitle').toUpperCase()}
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontFamily: 'Poppins_700Bold',
                  fontSize: 28,
                  marginTop: 6,
                }}
              >
                {weightLabel(compareStats.oneRmKg)}
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_600SemiBold',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                {compareStats.classification.level} • {compareStats.classification.percent}%
              </Text>
              {compareStats.averageKg ? (
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: 'Poppins_400Regular',
                    fontSize: 12,
                    marginTop: 8,
                  }}
                >
                  {t('pro.muscleHeatmap.compareAverage', {
                    avg: weightLabel(compareStats.averageKg),
                  })}
                  {compareStats.deltaVsAvgPct !== undefined ? (
                    <Text
                      style={{
                        color: compareStats.deltaVsAvgPct >= 0 ? colors.success : colors.error,
                        fontFamily: 'Poppins_700Bold',
                      }}
                    >
                      {' '}
                      ({compareStats.deltaVsAvgPct >= 0 ? '+' : ''}
                      {compareStats.deltaVsAvgPct}%)
                    </Text>
                  ) : null}
                </Text>
              ) : null}
            </View>
          ) : (
            <View style={{ marginBottom: SPACING.lg }}>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 12,
                }}
              >
                {t('pro.muscleHeatmap.compareNoData')}
              </Text>
            </View>
          )}
        </Animated.View>

        {/* Best record card */}
        {bestOverall && (
          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <View
              style={[
                {
                  borderRadius: RADIUS.xl,
                  borderWidth: 1,
                  borderColor: colors.borderSubtle ?? colors.border,
                  backgroundColor: colors.card,
                  marginBottom: SPACING.lg,
                  overflow: 'hidden',
                },
                theme.mode === 'light' ? SHADOWS.md : undefined,
              ]}
            >
              <View style={{ height: 4, backgroundColor: bestOverall.colorHex }} />
              <View style={{ padding: SPACING.lg }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ fontSize: 24, marginRight: 8 }}>
                    {LEVEL_EMOJI[bestOverall.level] || '💪'}
                  </Text>
                  <View>
                    <Text
                      style={{
                        color: colors.textSecondary,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 10,
                        letterSpacing: 1.5,
                      }}
                    >
                      {t('pro.muscleHeatmap.bestOverallTitle').toUpperCase()}
                    </Text>
                    <Text
                      style={{
                        color: colors.text,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 16,
                        marginTop: 2,
                      }}
                    >
                      {getExerciseName(t, bestOverall.exerciseId)}
                    </Text>
                  </View>
                </View>

                <Text
                  style={{
                    color: colors.text,
                    fontFamily: 'Poppins_700Bold',
                    fontSize: 42,
                    letterSpacing: -2,
                    marginTop: 8,
                  }}
                >
                  {weightLabel(bestOverall.oneRmKg)}
                </Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 12 }}>
                  <View
                    style={{
                      backgroundColor: bestOverall.colorHex + '25',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: RADIUS.full,
                    }}
                  >
                    <Text
                      style={{
                        color: bestOverall.colorHex,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 12,
                      }}
                    >
                      {gamifiedLevel(bestOverall.level)}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontFamily: 'Poppins_600SemiBold',
                      fontSize: 12,
                    }}
                  >
                    {t('pro.muscleHeatmap.potential', { pct: bestOverall.percent })}
                  </Text>
                </View>

                {bestOverall.averageKg && (
                  <View
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTopWidth: 1,
                      borderTopColor: colors.borderSubtle ?? colors.border,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.textSecondary,
                        fontFamily: 'Poppins_400Regular',
                        fontSize: 12,
                      }}
                    >
                      {t('pro.muscleHeatmap.intermediateAverageLabel')}{' '}
                      <Text style={{ fontFamily: 'Poppins_700Bold' }}>
                        {weightLabel(bestOverall.averageKg)}
                      </Text>
                      {bestOverall.deltaVsAvgPct !== undefined && (
                        <Text
                          style={{
                            color: bestOverall.deltaVsAvgPct >= 0 ? colors.success : colors.error,
                            fontFamily: 'Poppins_700Bold',
                          }}
                        >
                          {' '}
                          ({bestOverall.deltaVsAvgPct >= 0 ? '+' : ''}
                          {bestOverall.deltaVsAvgPct}%)
                        </Text>
                      )}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </Animated.View>
        )}

        {/* Radar chart */}
        <Animated.View
          entering={FadeInUp.delay(300).duration(400)}
          style={[
            {
              backgroundColor: colors.card,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? colors.border,
              padding: SPACING.md,
              marginBottom: SPACING.lg,
              alignItems: 'center',
            },
            theme.mode === 'light' ? SHADOWS.sm : undefined,
          ]}
        >
          <Text
            style={{
              color: colors.text,
              fontFamily: 'Poppins_700Bold',
              fontSize: 14,
              marginBottom: 8,
            }}
          >
            {t('pro.muscleHeatmap.radarTitle')}
          </Text>
          <StrengthRadar data={radarData} colors={colors} accent={theme.accent.color} />
        </Animated.View>

        {/* Muscle breakdown */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(400)}
          style={[
            {
              backgroundColor: colors.card,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? colors.border,
              padding: SPACING.lg,
              marginBottom: SPACING.lg,
            },
            theme.mode === 'light' ? SHADOWS.sm : undefined,
          ]}
        >
          <Text
            style={{
              color: colors.text,
              fontFamily: 'Poppins_700Bold',
              fontSize: 14,
              marginBottom: 4,
            }}
          >
            {t('pro.muscleHeatmap.breakdownTitle')}
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 12,
              marginBottom: SPACING.md,
            }}
          >
            {t('pro.muscleHeatmap.breakdownSubtitle')}
          </Text>

          {muscles.map((muscleId, idx) => {
            const v = byMuscle[muscleId];
            const label = t(`muscle.${muscleId}`);
            const level = v?.level ?? 'Zero';
            const percent = v?.percent ?? 0;
            const chipColor = v?.colorHex ?? colors.border;

            return (
              <View
                key={muscleId}
                style={{
                  paddingVertical: 12,
                  borderTopWidth: idx === 0 ? 0 : 1,
                  borderTopColor: colors.borderSubtle ?? colors.border,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 16, marginRight: 8 }}>{LEVEL_EMOJI[level]}</Text>
                    <View>
                      <Text
                        style={{
                          color: colors.text,
                          fontFamily: 'Poppins_600SemiBold',
                          fontSize: 14,
                        }}
                      >
                        {label}
                      </Text>
                      <Text
                        style={{
                          color: colors.textSecondary,
                          fontFamily: 'Poppins_400Regular',
                          fontSize: 11,
                          marginTop: 1,
                        }}
                      >
                        {gamifiedLevel(level)}
                        {v?.oneRmKg
                          ? ` • 1RM: ${Math.round(
                              weightDisplayFromKg(v.oneRmKg, prefs.units),
                            )}${unitSuffix}`
                          : ''}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ color: chipColor, fontFamily: 'Poppins_700Bold', fontSize: 16 }}>
                    {percent}%
                  </Text>
                </View>
                {/* Progress bar */}
                <View
                  style={{
                    height: 6,
                    backgroundColor: colors.surfaceElevated ?? colors.surface,
                    borderRadius: 3,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: `${percent}%`,
                      height: '100%',
                      backgroundColor: chipColor,
                      borderRadius: 3,
                    }}
                  />
                </View>
              </View>
            );
          })}
        </Animated.View>

        <Text
          style={{
            color: colors.textTertiary ?? colors.textSecondary,
            fontFamily: 'Poppins_400Regular',
            fontSize: 11,
            marginTop: SPACING.lg,
            textAlign: 'center',
          }}
        >
          {bodyWeightKg
            ? t('pro.muscleHeatmap.bodyWeightNote', {
                weight: `${round1(weightDisplayFromKg(bodyWeightKg, prefs.units))}${unitSuffix}`,
              })
            : t('pro.muscleHeatmap.bodyWeightMissing')}
        </Text>
      </ScrollView>

      {exercisePickerOpen && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.overlay,
            padding: SPACING.lg,
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? colors.border,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                padding: SPACING.lg,
                borderBottomWidth: 1,
                borderBottomColor: colors.borderSubtle ?? colors.border,
              }}
            >
              <Text style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 16 }}>
                {t('pro.muscleHeatmap.pickExerciseTitle')}
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                {t('pro.muscleHeatmap.pickExerciseMsg')}
              </Text>
              <TextInput
                value={exerciseQuery}
                onChangeText={setExerciseQuery}
                placeholder={t('pro.muscleHeatmap.pickExerciseSearchPlaceholder')}
                placeholderTextColor={colors.textSecondary}
                style={{
                  marginTop: SPACING.md,
                  backgroundColor: colors.surfaceElevated ?? colors.surface,
                  borderRadius: RADIUS.md,
                  borderWidth: 1,
                  borderColor: colors.borderSubtle ?? colors.border,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  color: colors.text,
                  fontFamily: 'Poppins_600SemiBold',
                  fontSize: 14,
                }}
              />
            </View>

            <ScrollView
              style={{ maxHeight: 360 }}
              contentContainerStyle={{ paddingVertical: 6 }}
              keyboardShouldPersistTaps="handled"
            >
              {filteredExercises.map((e) => {
                const active = e.id === compareExerciseId;
                return (
                  <TouchableOpacity
                    key={e.id}
                    onPress={() => {
                      setCompareExerciseId(e.id);
                      setExercisePickerOpen(false);
                    }}
                    activeOpacity={0.85}
                    style={{
                      paddingVertical: 12,
                      paddingHorizontal: SPACING.lg,
                      backgroundColor: active ? theme.accent.color + '18' : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontFamily: active ? 'Poppins_700Bold' : 'Poppins_600SemiBold',
                        fontSize: 14,
                      }}
                      numberOfLines={1}
                    >
                      {getExerciseName(t, e.id)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              {!filteredExercises.length && (
                <View style={{ padding: SPACING.lg }}>
                  <Text style={{ color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }}>
                    {t('pro.muscleHeatmap.pickExerciseNoResults')}
                  </Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setExercisePickerOpen(false)}
              activeOpacity={0.85}
              style={{
                padding: SPACING.md,
                borderTopWidth: 1,
                borderTopColor: colors.borderSubtle ?? colors.border,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: colors.textSecondary, fontFamily: 'Poppins_700Bold' }}>
                {t('common.close')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
