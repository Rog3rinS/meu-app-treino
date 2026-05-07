import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import Svg, {
  Circle,
  Defs,
  Line,
  Path,
  Stop,
  LinearGradient as SvgGradient,
  Text as SvgText,
} from 'react-native-svg';
import ViewShot from 'react-native-view-shot';
import { ShareCard } from '../../src/components/ShareCard';
import { EXERCISE_CATALOG, getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import BodyMeasurement from '../../src/db/models/BodyMeasurement';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { usePreferences } from '../../src/services/preferences';
import { setIsPro, useIsPro } from '../../src/services/pro';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import { classifyStrength } from '../../src/utils/strengthClassifier';
import { StrengthSex } from '../../src/utils/strengthStandards';
import {
  unitSuffixWeight,
  weightDisplayFromKg,
  weightKgFromDisplay,
  weightPlaceholder,
} from '../../src/utils/units';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

function estimate1RM(w: number, r: number) {
  if (w <= 0) return 0;
  if (r <= 1) return w;
  return w * (1 + r / 30);
}

function estimateNRM(oneRm: number, reps: number) {
  if (oneRm <= 0) return 0;
  if (reps <= 1) return oneRm;
  return oneRm / (1 + reps / 30);
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

const FORMULAS = [
  { id: 'epley', label: 'Epley', calc: (w: number, r: number) => w * (1 + r / 30) },
  { id: 'brzycki', label: 'Brzycki', calc: (w: number, r: number) => w * (36 / (37 - r)) },
  {
    id: 'lander',
    label: 'Lander',
    calc: (w: number, r: number) => (100 * w) / (101.3 - 2.67123 * r),
  },
];

const LEVEL_EMOJI: Record<string, string> = {
  Elite: '🔥',
  Avançado: '💪',
  Intermediário: '📈',
  Novato: '🌱',
  Iniciante: '🎯',
};

export default function OneRmScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const { t, locale } = useI18n();
  const isPro = useIsPro();
  const prefs = usePreferences();
  const sex: StrengthSex = prefs.sex === 'female' ? 'female' : 'male';
  const unitSuffix = unitSuffixWeight(prefs.units);
  const weightLabel = (valueKg: number) =>
    `${Math.round(weightDisplayFromKg(valueKg, prefs.units))} ${unitSuffix}`;

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    EXERCISE_CATALOG[0]?.id ?? '',
  );
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<{ date: Date; value: number }[]>([]);
  const [bodyWeightKg, setBodyWeightKg] = useState<number | undefined>(undefined);

  // Exercise picker (modal)
  const [exercisePickerOpen, setExercisePickerOpen] = useState(false);
  const [exerciseQuery, setExerciseQuery] = useState('');

  // Manual calculator
  const [manualWeightKg, setManualWeightKg] = useState('');
  const [manualReps, setManualReps] = useState('');
  const [formulaId, setFormulaId] = useState('epley');

  // Animation
  const progressValue = useSharedValue(0);

  const shotRef = useRef<any>(null);
  const exerciseLabel = useMemo(
    () => getExerciseName(t, selectedExerciseId),
    [t, selectedExerciseId],
  );

  useEffect(() => {
    (async () => {
      try {
        const userId = requireUserId();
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
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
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
        const map = new Map<string, number>();

        for (const s of sets as any[]) {
          const raw = (s as any)._raw || s;
          const isDone = (s as any).isDone ?? raw.is_done;
          if (isDone === false) continue;

          const exRaw = String((s as any).exerciseName ?? raw.exercise_name ?? '').trim();
          if (!exRaw) continue;
          const ex = routineExerciseIdToExerciseId[exRaw] || exRaw;
          if (!ex || ex !== selectedExerciseId) continue;

          const when = toDate((s as any).createdAt ?? raw.created_at ?? raw.updated_at);
          const key = ymd(when);

          const w = Number((s as any).weightKg ?? raw.weight_kg ?? 0);
          const r = Number((s as any).repsCount ?? raw.reps_count ?? 0);
          const oneRm = estimate1RM(w, r);
          const prev = map.get(key) ?? 0;
          if (oneRm > prev) map.set(key, oneRm);
        }

        const next = Array.from(map.entries())
          .map(([k, v]) => ({ date: new Date(k + 'T00:00:00'), value: v }))
          .sort((a, b) => a.date.getTime() - b.date.getTime());

        setPoints(next);
      } catch (e) {
        console.error(e);
        setPoints([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [selectedExerciseId]);

  const stats = useMemo(() => {
    if (!points.length) return { best: 0, current: 0, changePct: 0, first: 0 };
    const first = points[0].value;
    const current = points[points.length - 1].value;
    const best = Math.max(...points.map((p) => p.value));
    const changePct = first > 0 ? ((current - first) / first) * 100 : 0;
    return { best, current, changePct, first };
  }, [points]);

  const classification = useMemo(() => {
    if (stats.best <= 0) return null;
    return classifyStrength({
      exerciseId: selectedExerciseId,
      liftedWeightKg: stats.best,
      bodyWeightKg,
      sex,
    });
  }, [stats.best, selectedExerciseId, bodyWeightKg, sex]);

  useEffect(() => {
    if (classification) {
      progressValue.value = withTiming(classification.percent / 100, { duration: 800 });
    }
  }, [classification, progressValue]);

  const openExercisePicker = () => {
    setExerciseQuery('');
    setExercisePickerOpen(true);
  };

  const filteredExercises = useMemo(() => {
    const q = exerciseQuery.trim().toLowerCase();
    if (!q) return EXERCISE_CATALOG;
    return EXERCISE_CATALOG.filter((e) => {
      const name = getExerciseName(t, e.id).toLowerCase();
      return name.includes(q) || e.id.toLowerCase().includes(q);
    });
  }, [exerciseQuery, t]);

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

  const manual = useMemo(() => {
    const wDisplay = Number(manualWeightKg.replace(',', '.'));
    const r = Number(manualReps.replace(',', '.'));
    const wKg = Number.isFinite(wDisplay) ? weightKgFromDisplay(wDisplay, prefs.units) : NaN;
    if (!Number.isFinite(wKg) || wKg <= 0 || !Number.isFinite(r) || r < 1)
      return { oneRm: 0, twoRm: 0, threeRm: 0, fiveRm: 0 };
    const formula = FORMULAS.find((f) => f.id === formulaId) ?? FORMULAS[0];
    const oneRm = formula.calc(wKg, r);
    return {
      oneRm,
      twoRm: estimateNRM(oneRm, 2),
      threeRm: estimateNRM(oneRm, 3),
      fiveRm: estimateNRM(oneRm, 5),
    };
  }, [manualWeightKg, manualReps, formulaId, prefs.units]);

  const chart = useMemo(() => {
    const width = SCREEN_WIDTH - SPACING.lg * 2 - 32;
    const height = 160;
    const pad = { top: 20, right: 16, bottom: 30, left: 46 };

    if (points.length < 2) {
      return (
        <View style={{ height, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialIcons
            name="show-chart"
            size={40}
            color={colors.border}
            style={{ marginBottom: 8 }}
          />
          <Text
            style={{ color: colors.textSecondary, fontFamily: 'Poppins_400Regular', fontSize: 13 }}
          >
            {loading ? t('common.loading') : t('pro.oneRm.notEnoughData')}
          </Text>
        </View>
      );
    }

    const values = points.map((p) => weightDisplayFromKg(p.value, prefs.units));
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const span = Math.max(1, maxV - minV);
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const xFor = (i: number) => pad.left + (i * chartW) / (points.length - 1);
    const yFor = (v: number) => pad.top + ((maxV - v) * chartH) / span;

    const d = points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'} ${xFor(i)} ${yFor(weightDisplayFromKg(p.value, prefs.units))}`,
      )
      .join(' ');
    const areaD =
      d + ` L ${xFor(points.length - 1)} ${pad.top + chartH} L ${xFor(0)} ${pad.top + chartH} Z`;

    return (
      <Svg width={width} height={height}>
        <Defs>
          <SvgGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={theme.accent.color} stopOpacity="0.3" />
            <Stop offset="100%" stopColor={theme.accent.color} stopOpacity="0" />
          </SvgGradient>
        </Defs>

        {/* Grid lines */}
        {[0.25, 0.5, 0.75, 1].map((r, i) => (
          <Line
            key={i}
            x1={pad.left}
            x2={pad.left + chartW}
            y1={pad.top + chartH * (1 - r)}
            y2={pad.top + chartH * (1 - r)}
            stroke={colors.borderSubtle ?? colors.border}
            strokeWidth={1}
            strokeDasharray="4,4"
            opacity={0.5}
          />
        ))}

        {/* Area fill */}
        <Path d={areaD} fill="url(#areaGrad)" />

        {/* Line */}
        <Path
          d={d}
          stroke={theme.accent.color}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={xFor(i)}
            cy={yFor(weightDisplayFromKg(p.value, prefs.units))}
            r={5}
            fill={theme.accent.color}
            stroke={colors.card}
            strokeWidth={2}
          />
        ))}

        {/* Y axis labels */}
        <SvgText
          x={pad.left - 8}
          y={pad.top + 4}
          fill={colors.textSecondary}
          fontSize={10}
          textAnchor="end"
        >
          {Math.round(maxV)}
          {unitSuffix}
        </SvgText>
        <SvgText
          x={pad.left - 8}
          y={pad.top + chartH}
          fill={colors.textSecondary}
          fontSize={10}
          textAnchor="end"
        >
          {Math.round(minV)}
          {unitSuffix}
        </SvgText>

        {/* X axis labels */}
        <SvgText
          x={xFor(0)}
          y={height - 8}
          fill={colors.textSecondary}
          fontSize={9}
          textAnchor="middle"
        >
          {points[0].date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
        </SvgText>
        <SvgText
          x={xFor(points.length - 1)}
          y={height - 8}
          fill={colors.textSecondary}
          fontSize={9}
          textAnchor="middle"
        >
          {points[points.length - 1].date.toLocaleDateString(locale, {
            month: 'short',
            day: 'numeric',
          })}
        </SvgText>
      </Svg>
    );
  }, [colors, loading, points, t, theme.accent.color, locale, prefs.units, unitSuffix]);

  const progressBarStyle = useAnimatedStyle(() => ({ width: `${progressValue.value * 100}%` }));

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
            {t('pro.oneRm.title')}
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
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={{ paddingHorizontal: SPACING.lg, marginBottom: SPACING.md }}
        >
          <LinearGradient
            colors={[TC.primary + '20', TC.card]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: RADIUS.lg,
              borderWidth: 1,
              borderColor: TC.primary + '40',
              padding: SPACING.lg,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <MaterialIcons name="lock" size={20} color={TC.primary} />
              <Text
                style={{
                  color: TC.text,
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
                color: TC.textSecondary,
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
                  backgroundColor: TC.primary,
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
        </Animated.View>
      )}

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Exercise picker */}
        <TouchableOpacity
          onPress={openExercisePicker}
          activeOpacity={0.85}
          style={[
            {
              backgroundColor: TC.card,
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
            <Text style={{ color: colors.text, fontFamily: 'Poppins_700Bold', fontSize: 15 }}>
              {exerciseLabel}
            </Text>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: 'Poppins_400Regular',
                fontSize: 12,
                marginTop: 2,
              }}
            >
              {t('pro.oneRm.pickExerciseHint')}
            </Text>
          </View>
          <MaterialIcons name="expand-more" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Hero stats */}
        {stats.best > 0 && (
          <Animated.View entering={FadeInUp.delay(100).duration(400)}>
            <LinearGradient
              colors={[classification?.colorHex + '25' || theme.accent.color + '25', colors.card]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                {
                  borderRadius: RADIUS.xl,
                  borderWidth: 1,
                  borderColor: (classification?.colorHex || theme.accent.color) + '40',
                  marginBottom: SPACING.md,
                  overflow: 'hidden',
                },
                theme.mode === 'light' ? SHADOWS.md : undefined,
              ]}
            >
              <View
                style={{
                  height: 4,
                  backgroundColor: classification?.colorHex || theme.accent.color,
                }}
              />
              <View style={{ padding: SPACING.lg }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 28, marginRight: 12 }}>
                    {LEVEL_EMOJI[classification?.level ?? ''] || '💪'}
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
                      {t('pro.oneRm.bestTitle')}
                    </Text>
                    <Text
                      style={{
                        color: colors.text,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 36,
                        letterSpacing: -2,
                        marginTop: 2,
                      }}
                    >
                      {weightLabel(stats.best)}
                    </Text>
                  </View>
                </View>

                {/* Strength level bar */}
                {classification && (
                  <View style={{ marginTop: SPACING.md }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginBottom: 6,
                      }}
                    >
                      <Text
                        style={{
                          color: classification.colorHex,
                          fontFamily: 'Poppins_700Bold',
                          fontSize: 13,
                        }}
                      >
                        {classification.level}
                      </Text>
                      <Text
                        style={{
                          color: colors.textSecondary,
                          fontFamily: 'Poppins_600SemiBold',
                          fontSize: 13,
                        }}
                      >
                        {classification.percent}%
                      </Text>
                    </View>
                    <View
                      style={{
                        height: 8,
                        backgroundColor: colors.surfaceElevated ?? colors.surface,
                        borderRadius: 4,
                        overflow: 'hidden',
                      }}
                    >
                      <Animated.View
                        style={[
                          {
                            height: '100%',
                            backgroundColor: classification.colorHex,
                            borderRadius: 4,
                          },
                          progressBarStyle,
                        ]}
                      />
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginTop: 4,
                      }}
                    >
                      <Text
                        style={{
                          color: colors.textTertiary ?? colors.textSecondary,
                          fontFamily: 'Poppins_400Regular',
                          fontSize: 10,
                        }}
                      >
                        {t('pro.oneRm.levelBeginner')}
                      </Text>
                      <Text
                        style={{
                          color: colors.textTertiary ?? colors.textSecondary,
                          fontFamily: 'Poppins_400Regular',
                          fontSize: 10,
                        }}
                      >
                        {t('pro.oneRm.levelElite')}
                      </Text>
                    </View>
                  </View>
                )}

                <View style={{ flexDirection: 'row', marginTop: SPACING.md, gap: 10 }}>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: colors.surfaceElevated ?? colors.surface + '80',
                      borderRadius: RADIUS.md,
                      padding: 12,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.textSecondary,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 10,
                        letterSpacing: 1.2,
                      }}
                    >
                      {t('pro.oneRm.current').toUpperCase()}
                    </Text>
                    <Text
                      style={{
                        color: colors.text,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 20,
                        marginTop: 4,
                      }}
                    >
                      {weightLabel(stats.current)}
                    </Text>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: colors.surfaceElevated ?? colors.surface + '80',
                      borderRadius: RADIUS.md,
                      padding: 12,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.textSecondary,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 10,
                        letterSpacing: 1.2,
                      }}
                    >
                      {t('pro.oneRm.progressTitle')}
                    </Text>
                    <Text
                      style={{
                        color: stats.changePct >= 0 ? colors.success : colors.error,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 20,
                        marginTop: 4,
                      }}
                    >
                      {stats.changePct >= 0 ? '+' : ''}
                      {stats.changePct.toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Chart */}
        <Animated.View
          entering={FadeInUp.delay(200).duration(400)}
          style={[
            {
              backgroundColor: colors.card,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? colors.border,
              padding: SPACING.lg,
              marginBottom: SPACING.md,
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
            {t('pro.oneRm.historyTitle')}
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 12,
              marginBottom: SPACING.sm,
            }}
          >
            {t('pro.oneRm.historySubtitle')}
          </Text>
          {chart}
          <Text
            style={{
              color: colors.textTertiary ?? colors.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 10,
              marginTop: SPACING.sm,
              textAlign: 'center',
            }}
          >
            {t('pro.oneRm.formulaFootnote')}
          </Text>
        </Animated.View>

        {/* Manual calculator */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(400)}
          style={[
            {
              backgroundColor: colors.card,
              borderRadius: RADIUS.xl,
              borderWidth: 1,
              borderColor: colors.borderSubtle ?? colors.border,
              overflow: 'hidden',
              marginBottom: SPACING.md,
            },
            theme.mode === 'light' ? SHADOWS.sm : undefined,
          ]}
        >
          <LinearGradient
            colors={[theme.accent.color, theme.accent.color + '80']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ height: 4 }}
          />
          <View style={{ padding: SPACING.lg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <MaterialIcons name="calculate" size={20} color={theme.accent.color} />
              <Text
                style={{
                  color: colors.text,
                  fontFamily: 'Poppins_700Bold',
                  fontSize: 15,
                  marginLeft: 8,
                }}
              >
                {t('pro.oneRm.calculatorTitle')}
              </Text>
            </View>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: 'Poppins_400Regular',
                fontSize: 12,
                marginBottom: SPACING.md,
              }}
            >
              {t('pro.oneRm.calculatorSubtitle')}
            </Text>

            {/* Formula selector */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: SPACING.md }}>
              {FORMULAS.map((f) => {
                const active = formulaId === f.id;
                return (
                  <TouchableOpacity
                    key={f.id}
                    onPress={() => setFormulaId(f.id)}
                    activeOpacity={0.85}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: RADIUS.md,
                      backgroundColor: active
                        ? theme.accent.color
                        : colors.surfaceElevated ?? colors.surface,
                      borderWidth: 1,
                      borderColor: active
                        ? theme.accent.color
                        : colors.borderSubtle ?? colors.border,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: active ? '#000' : colors.text,
                        fontFamily: 'Poppins_700Bold',
                        fontSize: 12,
                      }}
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Inputs */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: 'Poppins_700Bold',
                    fontSize: 10,
                    letterSpacing: 1.2,
                    marginBottom: 6,
                  }}
                >
                  {t('pro.oneRm.inputWeight', {
                    unit: weightPlaceholder(prefs.units),
                  }).toUpperCase()}
                </Text>
                <TextInput
                  value={manualWeightKg}
                  onChangeText={setManualWeightKg}
                  placeholder={t('pro.oneRm.inputWeightPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  style={{
                    backgroundColor: colors.surfaceElevated ?? colors.surface,
                    borderRadius: RADIUS.md,
                    borderWidth: 1,
                    borderColor: colors.borderSubtle ?? colors.border,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    color: colors.text,
                    fontFamily: 'Poppins_600SemiBold',
                    fontSize: 16,
                  }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: 'Poppins_700Bold',
                    fontSize: 10,
                    letterSpacing: 1.2,
                    marginBottom: 6,
                  }}
                >
                  {t('pro.oneRm.inputReps').toUpperCase()}
                </Text>
                <TextInput
                  value={manualReps}
                  onChangeText={setManualReps}
                  placeholder={t('pro.oneRm.inputRepsPlaceholder')}
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  style={{
                    backgroundColor: colors.surfaceElevated ?? colors.surface,
                    borderRadius: RADIUS.md,
                    borderWidth: 1,
                    borderColor: colors.borderSubtle ?? colors.border,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    color: colors.text,
                    fontFamily: 'Poppins_600SemiBold',
                    fontSize: 16,
                  }}
                />
              </View>
            </View>

            {/* Results */}
            <View
              style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: SPACING.md }}
            >
              {[
                { k: '1RM', v: manual.oneRm, accent: true },
                { k: '2RM', v: manual.twoRm },
                { k: '3RM', v: manual.threeRm },
                { k: '5RM', v: manual.fiveRm },
              ].map((it) => (
                <View
                  key={it.k}
                  style={{
                    flex: 1,
                    minWidth: '45%',
                    backgroundColor: it.accent
                      ? theme.accent.color + '15'
                      : colors.surfaceElevated ?? colors.surface,
                    borderRadius: RADIUS.lg,
                    borderWidth: 1,
                    borderColor: it.accent
                      ? theme.accent.color + '40'
                      : colors.borderSubtle ?? colors.border,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      color: it.accent ? theme.accent.color : colors.textSecondary,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 11,
                      letterSpacing: 1.2,
                    }}
                  >
                    {it.k}
                  </Text>
                  <Text
                    style={{
                      color: colors.text,
                      fontFamily: 'Poppins_700Bold',
                      fontSize: 24,
                      marginTop: 4,
                      letterSpacing: -0.5,
                    }}
                  >
                    {it.v > 0 ? weightLabel(it.v) : '—'}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Share card */}
        <ViewShot
          ref={shotRef}
          options={{ format: 'png', quality: 1 }}
          style={{ marginBottom: SPACING.md }}
        >
          <ShareCard
            title={t('pro.shareCard.title', { exercise: exerciseLabel })}
            subtitle={t('pro.shareCard.subtitle')}
            value={stats.best > 0 ? weightLabel(stats.best) : '—'}
            footnote={t('pro.shareCard.caption', { locale })}
          />
        </ViewShot>

        <TouchableOpacity
          onPress={onShare}
          activeOpacity={0.85}
          style={[
            {
              backgroundColor: isPro ? theme.accent.color : colors.card,
              borderRadius: RADIUS.lg,
              paddingVertical: 16,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: isPro ? theme.accent.color : colors.borderSubtle ?? colors.border,
            },
            theme.mode === 'light' ? SHADOWS.sm : undefined,
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MaterialIcons name="share" size={20} color={isPro ? '#000' : colors.textSecondary} />
            <Text
              style={{
                color: isPro ? '#000' : colors.textSecondary,
                fontFamily: 'Poppins_700Bold',
                fontSize: 14,
                marginLeft: 8,
              }}
            >
              {t('pro.share.action')}
            </Text>
          </View>
        </TouchableOpacity>

        {bodyWeightKg ? (
          <Text
            style={{
              color: colors.textTertiary ?? colors.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 11,
              marginTop: SPACING.md,
              textAlign: 'center',
            }}
          >
            {t('pro.oneRm.bodyWeightNote', {
              weight: `${round1(weightDisplayFromKg(bodyWeightKg, prefs.units))}${unitSuffix}`,
            })}
          </Text>
        ) : (
          <Text
            style={{
              color: colors.textTertiary ?? colors.textSecondary,
              fontFamily: 'Poppins_400Regular',
              fontSize: 11,
              marginTop: SPACING.md,
              textAlign: 'center',
            }}
          >
            {t('pro.oneRm.bodyWeightMissing')}
          </Text>
        )}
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
                {t('pro.oneRm.pickExerciseTitle')}
              </Text>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontFamily: 'Poppins_400Regular',
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                {t('pro.oneRm.pickExerciseMsg')}
              </Text>
              <TextInput
                value={exerciseQuery}
                onChangeText={setExerciseQuery}
                placeholder={t('pro.oneRm.pickExerciseSearchPlaceholder')}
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
                const active = e.id === selectedExerciseId;
                return (
                  <TouchableOpacity
                    key={e.id}
                    onPress={() => {
                      setSelectedExerciseId(e.id);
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
                    {t('pro.oneRm.pickExerciseNoResults')}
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
