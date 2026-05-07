import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  LayoutAnimation,
  Modal,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  Path,
  Stop,
  LinearGradient as SvgLinearGradient,
  Text as SvgText,
} from 'react-native-svg';
import { getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { usePreferences } from '../../src/services/preferences';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import { kgToLb, unitSuffixWeight, weightDisplayFromKg } from '../../src/utils/units';

// Habilita animações no Android
// LayoutAnimation enabling is a no-op on New Architecture; removed to silence warnings.

// GlowOrb component
const GlowOrb = ({
  color,
  size,
  top,
  bottom,
  left,
  right,
  delay = 0,
}: {
  color: string;
  size: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  delay?: number;
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    const timer = setTimeout(() => {
      scale.value = withRepeat(
        withTiming(1.3, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
      opacity.value = withRepeat(
        withTiming(0.7, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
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
          bottom,
          left,
          right,
        },
        animatedStyle,
      ]}
    />
  );
};

function formatDateShort(d: Date | undefined, locale: string) {
  if (!d) return '-';
  return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
}

function toDate(value: any): Date {
  if (!value) return new Date(0);
  if (value instanceof Date) return value;
  if (typeof value === 'number') {
    return value < 1e12 ? new Date(value * 1000) : new Date(value);
  }
  if (typeof value === 'string') {
    const n = Number(value);
    if (!isNaN(n)) return n < 1e12 ? new Date(n * 1000) : new Date(n);
    const parsed = Date.parse(value);
    if (!isNaN(parsed)) return new Date(parsed);
  }
  if (value && typeof value === 'object' && 'seconds' in value) {
    const s = (value.seconds as number) || (value._seconds as number) || 0;
    const ns = (value.nanoseconds as number) || (value._nanoseconds as number) || 0;
    return new Date(s * 1000 + Math.floor(ns / 1e6));
  }
  return new Date(value);
}

export default function AchievementsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { t, locale } = useI18n();
  const prefs = usePreferences();
  const colors = theme.colors;
  const window = useWindowDimensions();
  const screenWidth = window.width;

  // Theme-aware colors
  const isLightMode = theme.mode === 'light';
  const isPurpleTheme = colors.primary === '#9333ea';

  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted,
    border: colors.border,
    primary: colors.primary,
    secondary: colors.secondary,
    glowOrb1: isPurpleTheme
      ? 'rgba(147, 51, 234, 0.15)'
      : isLightMode
      ? 'rgba(6, 182, 212, 0.08)'
      : 'rgba(6, 182, 212, 0.12)',
    glowOrb2: isPurpleTheme
      ? 'rgba(192, 132, 252, 0.12)'
      : isLightMode
      ? 'rgba(20, 184, 166, 0.06)'
      : 'rgba(20, 184, 166, 0.1)',
  };

  const ACTIVE_ACCENT = TC.primary;
  const SECONDARY_ACCENT = TC.secondary;

  // Estados de Dados
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [rawSets, setRawSets] = useState<any[]>([]);
  const [setsBySessionId, setSetsBySessionId] = useState<Record<string, any[]>>({});

  // Listas para os Filtros
  const [routinesList, setRoutinesList] = useState<string[]>([]);
  const [routineToExercisesMap, setRoutineToExercisesMap] = useState<Record<string, string[]>>({});

  // Estados de Filtro
  const [filter, setFilter] = useState<'7' | '30' | '90' | 'all'>('30');
  const [metric, setMetric] = useState<'max' | 'volume'>('max');

  // Novos Filtros Hierárquicos
  const [selectedRoutine, setSelectedRoutine] = useState<'all' | string>('all');
  const [selectedExercise, setSelectedExercise] = useState<'all' | string>('all');

  // Estado de UI
  const [selected, setSelected] = useState<any | null>(null);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animação ao mudar filtros
  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [filter, metric, selectedRoutine, selectedExercise]);

  // Ao mudar a rotina, sempre reseta o exercício para evitar filtro oculto
  useEffect(() => {
    setSelectedExercise('all');
  }, [selectedRoutine]);

  const load = async () => {
    setLoading(true);
    try {
      const userId = requireUserId();

      const sess = await database.get('workout_sessions').query(whereUserId(userId)).fetch();
      const sets = await database.get('performed_sets').query(whereUserId(userId)).fetch();
      const dbRoutineExercises = await database
        .get('routine_exercises')
        .query(whereUserId(userId))
        .fetch();
      const dbRoutines = await database.get('routines').query(whereUserId(userId)).fetch();

      // 1. Mapa routine_exercise.id -> exerciseId
      const routineExerciseIdToExerciseId: Record<string, string> = {};
      dbRoutineExercises.forEach((re: any) => {
        const raw = re._raw || re;
        routineExerciseIdToExerciseId[String(re.id)] = String(
          re.exerciseName ?? raw.exercise_name ?? '',
        ).trim();
      });

      // 1b. Mapa de Rotinas (id -> nome)
      const routineNameMap: Record<string, string> = {};
      dbRoutines.forEach((r: any) => {
        routineNameMap[r.id] = (r.name || '').trim();
      });

      // 2. Processar Sets e Normalizar
      const processedSets = sets.map((p: any) => {
        const raw = p._raw || p;
        const rawNameOrId = raw.exercise_name || raw.exerciseName || raw.exercise || raw.exerciseId;
        const exerciseId =
          routineExerciseIdToExerciseId[String(rawNameOrId)] || String(rawNameOrId || '').trim();
        return {
          ...raw,
          weightKg: p.weightKg ?? raw.weight_kg ?? 0,
          repsCount: p.repsCount ?? raw.reps_count ?? 0,
          sessionId: p.sessionId ?? raw.session_id,
          exerciseId,
          exerciseLabel: exerciseId ? getExerciseName(t, exerciseId) : t('common.unknown'),
        };
      });
      setRawSets(processedSets);

      // Precompute session_id -> sets[] to avoid repeated O(n) filters later.
      const bySession: Record<string, any[]> = {};
      for (const p of processedSets) {
        const sid = String(p.sessionId ?? p.session_id ?? '').trim();
        if (!sid) continue;
        if (!bySession[sid]) bySession[sid] = [];
        bySession[sid].push(p);
      }
      setSetsBySessionId(bySession);

      // 3. Processar Sessões e Criar Mapas de Rotina -> Exercícios
      const rMap: Record<string, Set<string>> = {};
      const uniqueRoutines = new Set<string>();

      const processedSessions = sess.map((s: any) => {
        const raw = s._raw || s;
        const routineId = raw.routine_id || raw.routineId || (s.routine && s.routine.id) || null;
        const rName =
          routineId && routineNameMap[routineId]
            ? routineNameMap[routineId]
            : t('analytics.freeWorkout');
        const trimmed = (rName || t('analytics.freeWorkout')).trim();
        uniqueRoutines.add(trimmed);

        if (!rMap[trimmed]) rMap[trimmed] = new Set();

        // Encontrar sets desta sessão para popular o mapa
        const setsOfSession = bySession[String(s.id)] || [];

        setsOfSession.forEach((p: any) => {
          if (p.exerciseId) rMap[trimmed].add(p.exerciseId);
        });

        const rawDate = s.startTime ?? s.date ?? raw.start_time ?? raw.created_at ?? null;
        return { id: s.id, date: toDate(rawDate), routineName: trimmed };
      });

      // Ordenar por data
      processedSessions.sort(
        (a: any, b: any) => (a.date?.getTime() || 0) - (b.date?.getTime() || 0),
      );
      setSessions(processedSessions);

      // Finalizar listas para o UI
      setRoutinesList(Array.from(uniqueRoutines).sort());

      const finalRoutineMap: Record<string, string[]> = {};
      Object.keys(rMap).forEach((key) => {
        finalRoutineMap[key] = Array.from(rMap[key]).sort();
      });
      setRoutineToExercisesMap(finalRoutineMap);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // 1. Filtra Sessões por Data E por Rotina Selecionada
  const filteredSessions = useMemo(() => {
    let result = sessions;

    // Filtro de Data
    if (filter !== 'all') {
      const days = Number(filter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      result = result.filter((s) => (s.date || new Date(0)) >= cutoff);
    }

    // Filtro de Rotina (Sessão) - comparação normalizada
    if (selectedRoutine !== 'all') {
      const target = (selectedRoutine || '').trim().toLowerCase();
      result = result.filter((s) => (s.routineName || '').trim().toLowerCase() === target);
    }

    return result;
  }, [sessions, filter, selectedRoutine]);

  // 2. Calcula Métricas (Max / Volume)
  const chartData = useMemo(() => {
    return filteredSessions
      .map((s) => {
        const setsAll = setsBySessionId[String(s.id)] || [];
        const setsForSession =
          selectedExercise === 'all'
            ? setsAll
            : setsAll.filter((p: any) => p.exerciseId === selectedExercise);

        let maxW = 0;
        let vol = 0;

        for (const p of setsForSession) {
          const w = Number(p.weightKg);
          const reps = Number(p.repsCount);
          if (w > maxW) maxW = w;
          vol += w * reps;
        }

        // Se filtrou por exercício e não teve nada naquele dia, retorna null
        if (selectedExercise !== 'all' && setsForSession.length === 0) return null;

        // Se não filtrou exercício, mas a sessão estava vazia (bug), retorna null
        if (setsForSession.length === 0) return null;

        return { ...s, maxWeight: maxW, volume: vol };
      })
      .filter(Boolean);
  }, [filteredSessions, selectedExercise, setsBySessionId]);

  // 3. Calcula Escala do Gráfico
  const { globalMax, globalAvg } = useMemo(() => {
    if (chartData.length === 0) return { globalMax: 0, globalAvg: 0 };

    const values = chartData.map((d) => (metric === 'max' ? d.maxWeight : d.volume));
    const max = Math.max(...values);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;

    return { globalMax: max, globalAvg: avg };
  }, [chartData, metric]);

  const activeColor = metric === 'max' ? ACTIVE_ACCENT : SECONDARY_ACCENT;

  const displayUnitLabel =
    metric === 'max' ? unitSuffixWeight(prefs.units) : t('analytics.metric.volumeUnit');

  const displayMetric = (value: number) => {
    if (!Number.isFinite(value)) return 0;
    if (metric === 'max') return weightDisplayFromKg(value, prefs.units);
    // volume is stored as (kg * reps). For imperial, scale by the same kg->lb factor.
    return prefs.units === 'imperial' ? kgToLb(value) : value;
  };

  const formatMetricValue = (value: number) => {
    return String(Math.round(displayMetric(value)));
  };

  // Lista dinâmica de exercícios para o segundo filtro
  const availableExercisesForRoutine = useMemo(() => {
    if (selectedRoutine === 'all') return [];
    return routineToExercisesMap[(selectedRoutine || '').trim()] || [];
  }, [selectedRoutine, routineToExercisesMap]);

  const handleShare = async () => {
    try {
      const period =
        filter === 'all' ? t('common.all') : t('session.periodDays', { count: Number(filter) });
      const title = t('analytics.title');
      const message = [
        t('analytics.share.period', { period }),
        t('analytics.share.routine', {
          name: selectedRoutine === 'all' ? t('analytics.overall') : String(selectedRoutine),
        }),
        t('analytics.share.exercise', {
          name:
            selectedExercise === 'all'
              ? t('common.all')
              : getExerciseName(t, String(selectedExercise)),
        }),
        t('analytics.share.best', {
          value: `${Math.round(displayMetric(globalMax))} ${displayUnitLabel}`,
        }),
        t('analytics.share.avg', {
          value: `${Math.round(displayMetric(globalAvg))} ${displayUnitLabel}`,
        }),
      ].join('\n');
      await Share.share({ title, message });
    } catch (e) {
      console.error(e);
    }
  };

  const summary = useMemo(() => {
    const count = chartData.length;
    if (count === 0) {
      return { count: 0, firstValue: 0, lastValue: 0, changePct: 0 };
    }

    const first = chartData[0];
    const last = chartData[count - 1];
    const firstValue = metric === 'max' ? Number(first.maxWeight) : Number(first.volume);
    const lastValue = metric === 'max' ? Number(last.maxWeight) : Number(last.volume);

    const denom = Math.abs(firstValue) > 0 ? Math.abs(firstValue) : 1;
    const changePct = ((lastValue - firstValue) / denom) * 100;

    return { count, firstValue, lastValue, changePct };
  }, [chartData, metric]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: TC.bg }]}>
        <ActivityIndicator size="large" color={ACTIVE_ACCENT} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: TC.bg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={isLightMode ? 'dark-content' : 'light-content'}
        backgroundColor={TC.bg}
      />

      {/* Animated background orbs */}
      <GlowOrb color={TC.glowOrb1} size={200} top={-60} right={-80} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={180} bottom={200} left={-70} delay={500} />

      {/* HEADER */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={[styles.backBtn, { backgroundColor: TC.surface }]}
        >
          <MaterialIcons name="arrow-back" size={22} color={TC.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerLabel, { color: TC.primary }]}>
            {t('analytics.headerLabel')}
          </Text>
          <Text style={[styles.headerTitle, { color: TC.text }]}>{t('analytics.title')}</Text>
        </View>

        <TouchableOpacity onPress={handleShare}>
          <LinearGradient colors={[TC.primary, TC.secondary]} style={styles.shareBtn}>
            <MaterialIcons name="share" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: SPACING.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {/* FILTRO DATA & METRICA */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.topFiltersContainer}
        >
          {/* Data */}
          <View
            style={[styles.compactFilterRow, { backgroundColor: TC.card, borderColor: TC.border }]}
          >
            {['7', '30', '90', 'all'].map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f as any)}
                style={[styles.miniPill, filter === f && { backgroundColor: TC.primary + '20' }]}
              >
                <Text
                  style={[
                    styles.miniPillText,
                    { color: TC.textMuted },
                    filter === f && { color: TC.primary, fontWeight: '700' },
                  ]}
                >
                  {f === 'all'
                    ? t('common.all')
                    : t('measurements.period.daysShort', { count: Number(f) })}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Métrica */}
          <View style={[styles.metricSwitch, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <TouchableOpacity
              onPress={() => setMetric('max')}
              style={[
                styles.metricOption,
                metric === 'max' && { backgroundColor: TC.primary + '20' },
              ]}
            >
              <Text
                style={[
                  styles.metricText,
                  { color: TC.textMuted },
                  metric === 'max' && { color: TC.primary, fontWeight: '700' },
                ]}
              >
                {t('analytics.metric.maxShort')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setMetric('volume')}
              style={[
                styles.metricOption,
                metric === 'volume' && { backgroundColor: TC.primary + '20' },
              ]}
            >
              <Text
                style={[
                  styles.metricText,
                  { color: TC.textMuted },
                  metric === 'volume' && { color: TC.primary, fontWeight: '700' },
                ]}
              >
                {t('analytics.metric.volumeShort')}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* --- NÍVEL 1: SELETOR DE ROTINA --- */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: TC.primary }]}>
            {t('analytics.filterRoutine')}
          </Text>
        </View>
        <View style={{ height: 50, marginBottom: SPACING.sm }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: SPACING.md }}
          >
            <TouchableOpacity
              onPress={() => setSelectedRoutine('all')}
              style={[
                styles.chip,
                { borderColor: TC.border, backgroundColor: TC.surface },
                selectedRoutine === 'all' && {
                  backgroundColor: TC.primary + '20',
                  borderColor: TC.primary,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: TC.textSecondary },
                  selectedRoutine === 'all' && { color: TC.primary, fontWeight: '700' },
                ]}
              >
                {t('common.all')}
              </Text>
            </TouchableOpacity>

            {routinesList.map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setSelectedRoutine(r)}
                style={[
                  styles.chip,
                  { borderColor: TC.border, backgroundColor: TC.surface },
                  selectedRoutine === r && {
                    backgroundColor: TC.primary + '20',
                    borderColor: TC.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: TC.textSecondary },
                    selectedRoutine === r && { color: TC.primary, fontWeight: '700' },
                  ]}
                >
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* --- NÍVEL 2: SELETOR DE EXERCÍCIO (Condicional) --- */}
        {selectedRoutine !== 'all' && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionLabel, { color: TC.primary }]}>
                {t('analytics.filterExerciseInRoutine', {
                  routine: String(selectedRoutine).toUpperCase(),
                })}
              </Text>
            </View>
            <View style={{ height: 50, marginBottom: SPACING.md }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: SPACING.md }}
              >
                <TouchableOpacity
                  onPress={() => setSelectedExercise('all')}
                  style={[
                    styles.chip,
                    { borderColor: TC.border, backgroundColor: TC.surface },
                    selectedExercise === 'all' && {
                      backgroundColor: TC.primary + '20',
                      borderColor: TC.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: TC.textSecondary },
                      selectedExercise === 'all' && { color: TC.primary, fontWeight: '700' },
                    ]}
                  >
                    {t('common.all')}
                  </Text>
                </TouchableOpacity>

                {availableExercisesForRoutine.map((ex) => (
                  <TouchableOpacity
                    key={ex}
                    onPress={() => setSelectedExercise(ex)}
                    style={[
                      styles.chip,
                      { borderColor: TC.border, backgroundColor: TC.surface },
                      selectedExercise === ex && {
                        backgroundColor: TC.primary + '20',
                        borderColor: TC.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: TC.textSecondary },
                        selectedExercise === ex && { color: TC.primary, fontWeight: '700' },
                      ]}
                    >
                      {getExerciseName(t, ex)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {/* --- BIG NUMBERS --- */}
        <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
              {metric === 'max' ? t('analytics.maxLoad') : t('analytics.volume')}
            </Text>
            <Text style={[styles.statValue, { color: activeColor }]}>
              {Math.round(displayMetric(globalMax))}{' '}
              <Text style={[styles.statUnit, { color: TC.textSecondary }]}>{displayUnitLabel}</Text>
            </Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
              {t('analytics.avg')}
            </Text>
            <Text style={[styles.statValue, { color: TC.text }]}>
              {Math.round(displayMetric(globalAvg))}{' '}
              <Text style={[styles.statUnit, { color: TC.textSecondary }]}>{displayUnitLabel}</Text>
            </Text>
          </View>
        </Animated.View>

        {/* --- RESUMO --- */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
              {t('analytics.summary.sessions')}
            </Text>
            <Text style={[styles.statValue, { color: TC.text }]}>{summary.count}</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
              {t('analytics.summary.change')}
            </Text>
            <Text style={[styles.statValue, { color: activeColor }]}>
              {Number.isFinite(summary.changePct)
                ? `${summary.changePct >= 0 ? '+' : ''}${Math.round(summary.changePct)}%`
                : '-'}
            </Text>
          </View>
        </Animated.View>

        {/* --- GRÁFICO --- */}
        <Animated.View entering={FadeInDown.delay(250).springify()} style={styles.chartContainer}>
          {chartData.length === 0 ? (
            <View style={styles.emptyChart}>
              <LinearGradient
                colors={[TC.primary + '20', TC.secondary + '10']}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MaterialIcons name="bar-chart" size={40} color={TC.primary} />
              </LinearGradient>
              <Text style={[styles.emptyText, { color: TC.textSecondary }]}>
                {selectedRoutine === 'all'
                  ? t('analytics.empty.selectRoutine')
                  : t('analytics.empty.noData')}
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chartScroll}
            >
              {(() => {
                const POINT_GAP = 44;
                const PADDING_X = 18;
                const CHART_H = 200;
                const LABEL_H = 20;
                const width = Math.max(
                  screenWidth - SPACING.md * 2,
                  PADDING_X * 2 + (chartData.length - 1) * POINT_GAP,
                );
                const height = CHART_H + LABEL_H;

                const values = chartData.map((d: any) =>
                  metric === 'max' ? Number(d.maxWeight) : Number(d.volume),
                );
                const max = Math.max(1, ...values);

                const points = chartData.map((d: any, i: number) => {
                  const v = metric === 'max' ? Number(d.maxWeight) : Number(d.volume);
                  const x = PADDING_X + i * POINT_GAP;
                  const y = CHART_H - (v / max) * (CHART_H - 12) - 6;
                  return { d, i, v, x, y };
                });

                const linePath = points
                  .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                  .join(' ');

                const areaPath = `${linePath} L ${points[points.length - 1].x} ${CHART_H} L ${
                  points[0].x
                } ${CHART_H} Z`;

                const peakValue = Math.max(...values);

                return (
                  <View style={[styles.svgChartWrap, { width }]}>
                    <Svg width={width} height={height}>
                      <Defs>
                        <SvgLinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0" stopColor={activeColor} stopOpacity={0.26} />
                          <Stop offset="1" stopColor={activeColor} stopOpacity={0.02} />
                        </SvgLinearGradient>
                      </Defs>

                      <Path d={areaPath} fill="url(#area)" />
                      {/* glow */}
                      <Path
                        d={linePath}
                        stroke={activeColor}
                        strokeWidth={8}
                        fill="none"
                        opacity={0.12}
                      />
                      <Path d={linePath} stroke={activeColor} strokeWidth={3.5} fill="none" />

                      {points.map((p) => {
                        const isPeak = p.v === peakValue;
                        return (
                          <Circle
                            key={p.d.id}
                            cx={p.x}
                            cy={p.y}
                            r={isPeak ? 6 : 4}
                            fill={activeColor}
                            stroke={activeColor}
                            strokeWidth={2}
                            onPress={() => setSelected(p.d)}
                          />
                        );
                      })}

                      {points.map((p) => (
                        <SvgText
                          key={`${p.d.id}-label`}
                          x={p.x}
                          y={CHART_H + 16}
                          fontSize={10}
                          fontFamily="Poppins_400Regular"
                          fill={colors.textSecondary}
                          textAnchor="middle"
                        >
                          {formatDateShort(p.d.date, locale)}
                        </SvgText>
                      ))}
                    </Svg>

                    <View
                      style={[
                        styles.valuePill,
                        { backgroundColor: TC.card, borderColor: TC.border },
                      ]}
                    >
                      <Text style={[styles.valuePillText, { color: TC.textSecondary }]}>
                        {t('analytics.summary.first')}: {formatMetricValue(summary.firstValue)}{' '}
                        {displayUnitLabel}
                        {'  '}•{'  '}
                        {t('analytics.summary.last')}: {formatMetricValue(summary.lastValue)}{' '}
                        {displayUnitLabel}
                      </Text>
                    </View>
                  </View>
                );
              })()}
            </ScrollView>
          )}
        </Animated.View>
      </ScrollView>

      {/* --- MODAL DETALHES --- */}
      <Modal
        visible={!!selected}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSelected(null)}
        >
          <View style={[styles.modalContent, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.modalDate, { color: TC.text }]}>
              {selected ? new Date(selected.date).toLocaleDateString(locale) : ''}
            </Text>
            <Text style={[styles.modalRoutine, { color: ACTIVE_ACCENT }]}>
              {selected?.routineName}
            </Text>

            <View style={[styles.divider, { backgroundColor: TC.border }]} />

            <View style={styles.modalRow}>
              <Text style={[styles.modalLabel, { color: TC.textSecondary }]}>
                {t('analytics.maxLoad')}
              </Text>
              <Text style={[styles.modalValue, { color: ACTIVE_ACCENT }]}>
                {selected
                  ? `${Math.round(displayMetric(Number(selected.maxWeight)))} ${unitSuffixWeight(
                      prefs.units,
                    )}`
                  : '-'}
              </Text>
            </View>

            <View style={styles.modalRow}>
              <Text style={[styles.modalLabel, { color: TC.textSecondary }]}>
                {t('analytics.volume')}
              </Text>
              <Text style={[styles.modalValue, { color: SECONDARY_ACCENT }]}>
                {selected
                  ? `${Math.round(displayMetric(Number(selected.volume)))} ${t(
                      'analytics.metric.volumeUnit',
                    )}`
                  : '-'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerLabel: {
    fontSize: 11,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 1,
  },
  headerTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Top Filters Compact
  topFiltersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
    paddingTop: SPACING.md,
  },
  compactFilterRow: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: SPACING.xs,
    borderWidth: 1,
  },
  miniPill: { paddingVertical: SPACING.xs, paddingHorizontal: SPACING.sm, borderRadius: RADIUS.sm },
  miniPillActive: {},
  miniPillText: { fontSize: 12, fontFamily: 'Poppins_600SemiBold' },
  miniPillTextActive: { color: '#FFF' },

  metricSwitch: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: SPACING.xs,
    borderWidth: 1,
  },
  metricOption: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  metricOptionActive: {},
  metricText: { fontSize: 12, fontFamily: 'Poppins_700Bold' },

  // Sections
  sectionHeader: { paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  sectionLabel: { fontSize: 11, fontFamily: 'Poppins_700Bold', letterSpacing: 1 },

  // Chips
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    marginRight: SPACING.sm,
    backgroundColor: 'transparent',
  },
  chipText: { fontSize: 13, fontFamily: 'Poppins_600SemiBold' },

  statsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  statBox: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  statLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: SPACING.xs,
    fontFamily: 'Poppins_600SemiBold',
  },
  statValue: { fontSize: 24, fontFamily: 'Poppins_700Bold' },
  statUnit: { fontSize: 14, fontWeight: 'normal' },

  chartContainer: { height: 260, justifyContent: 'center' },
  chartScroll: { paddingHorizontal: SPACING.md, alignItems: 'center', paddingVertical: SPACING.sm },
  emptyChart: { width: '100%', alignItems: 'center', justifyContent: 'center', height: 200 },
  emptyText: { marginTop: SPACING.md, fontFamily: 'Poppins_400Regular' },

  svgChartWrap: { justifyContent: 'center', alignItems: 'center' },
  valuePill: {
    marginTop: SPACING.sm,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  valuePillText: { fontSize: 11, fontFamily: 'Poppins_400Regular' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    ...SHADOWS.lg,
  },
  modalDate: { fontSize: 18, fontFamily: 'Poppins_700Bold', textAlign: 'center' },
  modalRoutine: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    fontFamily: 'Poppins_600SemiBold',
  },
  divider: { height: 1, marginVertical: SPACING.md },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  modalLabel: { fontSize: 16, fontFamily: 'Poppins_400Regular' },
  modalValue: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
});
