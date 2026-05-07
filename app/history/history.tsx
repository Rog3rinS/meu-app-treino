import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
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
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { reportError } from '../../src/services/errorReporting';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';

// ═══════════════════════════════════════════════════════════════════
// ANIMATED GLOW ORB - Breathing animation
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

// Habilita animações no Android
// LayoutAnimation enabling is a no-op on New Architecture; removed to silence warnings.

// Formata Data amigável
function formatFriendlyDate(
  date: Date,
  locale: string,
  t: (key: string, params?: Record<string, string | number>) => string,
) {
  const now = new Date();
  if (!date || isNaN(date.getTime())) return '-';

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, now)) return t('history.today');

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) return t('history.yesterday');

  return date.toLocaleDateString(locale, { day: '2-digit', month: 'short' }).replace('.', '');
}

// Converte vários formatos possíveis para Date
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

const HistoryRow = React.memo(function HistoryRow({
  item,
  colors,
  accent,
  locale,
  t,
  onPress,
}: {
  item: any;
  colors: any;
  accent: string;
  locale: string;
  t: (key: string, params?: Record<string, string | number>) => string;
  onPress: (id: string) => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      activeOpacity={0.7}
      onPress={() => onPress(String(item.id))}
    >
      <View style={[styles.cardAccent, { backgroundColor: accent }]} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={[styles.dateText, { color: accent }]}>
            {formatFriendlyDate(item.date, locale, t)}
          </Text>
          <View
            style={[
              styles.metaBadge,
              { backgroundColor: colors.surfaceElevated ?? colors.surface },
            ]}
          >
            <MaterialIcons name="fitness-center" size={12} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.totalVolume >= 1000
                ? `${(item.totalVolume / 1000).toFixed(1)}k kg`
                : `${Math.round(item.totalVolume)} kg`}
            </Text>
          </View>
        </View>

        <Text style={[styles.routineTitle, { color: colors.text }]}>{item.routineName}</Text>

        <Text style={[styles.exerciseSummary, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.exercisesList && item.exercisesList.length
            ? item.exercisesList
            : item.totalSets
            ? t('history.exerciseUnresolved')
            : t('history.exerciseNone')}
        </Text>

        <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            {t('history.setsDone', { count: item.totalSets })}
          </Text>
          <MaterialIcons name="chevron-right" size={20} color={colors.border} />
        </View>
      </View>
    </TouchableOpacity>
  );
});

export default function HistoryScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, locale } = useI18n();
  const [loading, setLoading] = useState(true);
  const [historyData, setHistoryData] = useState<any[]>([]);

  const ROUTINE_ALL = '__all__';

  // --- NOVOS ESTADOS PARA FILTRO ---
  const [selectedRoutine, setSelectedRoutine] = useState<string>(ROUTINE_ALL);
  const [routineOptions, setRoutineOptions] = useState<string[]>([ROUTINE_ALL]);

  // --- ESTADO DE ORDENAÇÃO ---
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'volume-desc' | 'volume-asc'>(
    'date-desc',
  );

  useFocusEffect(
    useCallback(() => {
      loadHistory();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const loadHistory = async () => {
    setLoading(true);
    try {
      const userId = requireUserId();

      const [sessions, sets, routineExercises, routines] = await Promise.all([
        database.get('workout_sessions').query(whereUserId(userId)).fetch(),
        database.get('performed_sets').query(whereUserId(userId)).fetch(),
        database.get('routine_exercises').query(whereUserId(userId)).fetch(),
        database.get('routines').query(whereUserId(userId)).fetch(),
      ]);

      const routineExerciseIdToExerciseId: Record<string, string> = {};
      routineExercises.forEach((re: any) => {
        const raw = re._raw || re;
        routineExerciseIdToExerciseId[String(re.id)] = String(
          re.exerciseName ?? raw.exercise_name ?? '',
        ).trim();
      });

      const routineNameMap: Record<string, string> = {};
      routines.forEach((r: any) => {
        routineNameMap[r.id] = (r.name || t('history.freeWorkout')).trim();
      });

      const sessionMap: Record<string, any> = {};

      sessions.forEach((s: any) => {
        const raw = s._raw || s;
        const routineId = raw.routine_id || raw.routineId || (s.routine && s.routine.id) || null;
        const rName = routineId
          ? routineNameMap[routineId] || t('history.freeWorkout')
          : t('history.freeWorkout');
        const rawDate = s.startTime ?? s.date ?? raw.start_time ?? raw.created_at ?? null;
        sessionMap[s.id] = {
          id: s.id,
          date: toDate(rawDate),
          duration: s.duration || 0,
          routineName: (rName || t('history.freeWorkout')).trim(),
          totalVolume: 0,
          totalSets: 0,
          exercises: new Set<string>(),
        };
      });

      sets.forEach((p: any) => {
        const rawP = p._raw || p;
        const sid = rawP.session_id || p.sessionId || p.session?.id || p.session_id;
        const session = sessionMap[sid];

        if (session) {
          const rawName = String(
            (p as any).exerciseName ??
              rawP.exercise_name ??
              rawP.exerciseName ??
              rawP.exerciseId ??
              '',
          ).trim();
          const resolvedExerciseId =
            routineExerciseIdToExerciseId[String(rawName)] || String(rawName || '').trim();
          const resolvedName = resolvedExerciseId
            ? getExerciseName(t, resolvedExerciseId)
            : t('common.unknown');

          const weight = Number(p.weightKg ?? rawP.weight_kg ?? rawP.weightKg ?? 0) || 0;
          const reps = Number(p.repsCount ?? rawP.reps_count ?? rawP.repsCount ?? 0) || 0;

          session.totalVolume += weight * reps;
          session.totalSets += 1;
          session.exercises.add(resolvedName);
        }
      });

      const historyList = Object.values(sessionMap)
        .map((s: any) => ({
          ...s,
          exercisesList: Array.from(s.exercises).join(', '),
        }))
        .sort((a: any, b: any) => b.date.getTime() - a.date.getTime());

      // --- LÓGICA DE EXTRAÇÃO DE FILTROS ---
      const uniqueRoutines = Array.from(
        new Set(historyList.map((item) => item.routineName)),
      ).sort();
      setRoutineOptions([ROUTINE_ALL, ...uniqueRoutines]);

      setHistoryData(historyList);
    } catch (e) {
      reportError(e, { scope: 'history.load' });
      showAppAlert({ title: t('common.error'), message: t('history.errors.loadFail') });
    }
    setLoading(false);
  };

  // --- LÓGICA DE FILTRAGEM E ORDENAÇÃO ---
  const filteredData = useMemo(() => {
    const selectedNormalized = (selectedRoutine || '').trim();
    let data =
      selectedRoutine === ROUTINE_ALL
        ? historyData
        : historyData.filter((item) => (item.routineName || '').trim() === selectedNormalized);

    // Aplicar ordenação
    switch (sortBy) {
      case 'date-desc':
        data = [...data].sort((a, b) => {
          const d = b.date.getTime() - a.date.getTime();
          if (d !== 0) return d;
          return String(b.id).localeCompare(String(a.id));
        });
        break;
      case 'date-asc':
        data = [...data].sort((a, b) => {
          const d = a.date.getTime() - b.date.getTime();
          if (d !== 0) return d;
          return String(a.id).localeCompare(String(b.id));
        });
        break;
      case 'volume-desc':
        data = [...data].sort((a, b) => {
          const v = (b.totalVolume || 0) - (a.totalVolume || 0);
          if (v !== 0) return v;
          return b.date.getTime() - a.date.getTime();
        });
        break;
      case 'volume-asc':
        data = [...data].sort((a, b) => {
          const v = (a.totalVolume || 0) - (b.totalVolume || 0);
          if (v !== 0) return v;
          return b.date.getTime() - a.date.getTime();
        });
        break;
    }

    return data;
  }, [historyData, selectedRoutine, sortBy]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getSortLabel = () => {
    switch (sortBy) {
      case 'date-desc':
        return t('history.sort.recent');
      case 'date-asc':
        return t('history.sort.old');
      case 'volume-desc':
        return t('history.sort.volumeHigh');
      case 'volume-asc':
        return t('history.sort.volumeLow');
    }
  };

  const openSortAlert = () => {
    showAppAlert({
      title: t('history.sort.title'),
      message: t('history.sort.choose'),
      buttons: [
        { text: t('history.sort.recent'), onPress: () => setSortBy('date-desc') },
        { text: t('history.sort.old'), onPress: () => setSortBy('date-asc') },
        { text: t('history.sort.volumeHigh'), onPress: () => setSortBy('volume-desc') },
        { text: t('history.sort.volumeLow'), onPress: () => setSortBy('volume-asc') },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  const colors = theme.colors;
  const accent = theme.accent.color;
  const insets = useSafeAreaInsets();

  // Theme Colors Object
  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted ?? colors.textSecondary,
    border: colors.border,
    primary: accent,
    glowOrb1: colors.glowOrb1 || 'rgba(6,182,212,0.12)',
    glowOrb2: colors.glowOrb2 || 'rgba(59,130,246,0.10)',
  };

  const handlePressItem = useCallback(
    (sessionId: string) => {
      router.push(`/history/${sessionId}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: any; index: number }) => (
      <Animated.View entering={FadeInDown.delay(80 + index * 40).springify()}>
        <HistoryRow
          item={item}
          colors={colors}
          accent={accent}
          locale={locale}
          t={t}
          onPress={handlePressItem}
        />
      </Animated.View>
    ),
    [accent, colors, handlePressItem, locale, t],
  );

  return (
    <View style={[styles.container, { backgroundColor: TC.bg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={TC.bg}
      />

      {/* GLOW ORBS */}
      <GlowOrb color={TC.glowOrb1} size={220} top={-60} right={-80} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={260} bottom={200} left={-100} delay={500} />

      {/* HEADER */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: TC.border }]}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={[styles.backBtn, { backgroundColor: TC.surface }]}
        >
          <MaterialIcons name="arrow-back" size={24} color={TC.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: TC.text }]}>{t('history.title')}</Text>
          <Animated.View entering={FadeIn.delay(200)}>
            <LinearGradient
              colors={[TC.primary, TC.primary + '80']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.headerAccent}
            />
          </Animated.View>
        </View>

        <TouchableOpacity
          onPress={openSortAlert}
          style={[styles.backBtn, { backgroundColor: TC.surface }]}
        >
          <MaterialIcons name="sort" size={24} color={TC.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* ÁREA DE FILTROS */}
      {!loading && (
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: SPACING.md }}
          >
            {routineOptions.map((routine, i) => {
              const isSelected = selectedRoutine === routine;
              return (
                <Animated.View key={routine} entering={FadeInDown.delay(150 + i * 30).springify()}>
                  <TouchableOpacity
                    onPress={() => setSelectedRoutine(routine)}
                    style={[
                      styles.filterChip,
                      { backgroundColor: TC.surface, borderColor: TC.border },
                      isSelected && { backgroundColor: TC.primary, borderColor: TC.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        { color: TC.textSecondary },
                        isSelected && styles.filterTextActive,
                      ]}
                    >
                      {routine === ROUTINE_ALL ? t('common.all') : routine}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </ScrollView>
        </Animated.View>
      )}

      {/* LISTA DE TREINOS */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={TC.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS === 'android'}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={8}
          ListEmptyComponent={
            <Animated.View entering={FadeIn.delay(200)} style={styles.emptyState}>
              <View style={[styles.emptyIconContainer, { backgroundColor: TC.surface }]}>
                <MaterialIcons name="history" size={48} color={TC.border} />
              </View>
              <Text style={[styles.emptyText, { color: TC.textSecondary }]}>
                {selectedRoutine === ROUTINE_ALL
                  ? t('history.emptyAll')
                  : t('history.emptyForRoutine', { name: selectedRoutine })}
              </Text>
            </Animated.View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 10,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.3,
  },
  headerAccent: {
    height: 3,
    width: 40,
    borderRadius: 2,
    marginTop: 4,
  },
  backBtn: {
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    ...SHADOWS.sm,
  },

  // Filtros
  filterContainer: {
    paddingVertical: SPACING.sm,
    zIndex: 10,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
  },
  filterText: {
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_700Bold',
  },

  // Lista
  listContent: { padding: SPACING.md },

  // Card Design
  card: {
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    flexDirection: 'row',
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  cardAccent: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'Poppins_700Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  metaText: {
    fontSize: 12,
    marginLeft: SPACING.xs,
    fontFamily: 'Poppins_600SemiBold',
  },
  routineTitle: {
    fontSize: 17,
    fontFamily: 'Poppins_700Bold',
    marginBottom: SPACING.sm,
  },
  exerciseSummary: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: SPACING.sm,
  },
  footerText: {
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
  },

  emptyState: {
    alignItems: 'center',
    marginTop: 100,
    paddingHorizontal: SPACING.xl,
  },
  emptyIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyText: {
    marginTop: SPACING.sm,
    fontSize: 15,
    fontFamily: 'Poppins_400Regular',
    textAlign: 'center',
  },
});
