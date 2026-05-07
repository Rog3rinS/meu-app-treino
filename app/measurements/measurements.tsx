import { MaterialIcons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  LayoutAnimation,
  Modal,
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
import { database } from '../../src/db';
import BodyMeasurement from '../../src/db/models/BodyMeasurement';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { usePreferences } from '../../src/services/preferences';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import {
  lengthDisplayFromCm,
  unitSuffixLength,
  unitSuffixWeight,
  weightDisplayFromKg,
} from '../../src/utils/units';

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

// Habilita animações no Android
// LayoutAnimation enabling is a no-op on New Architecture; removed to silence warnings.

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const SCREEN_WIDTH = Dimensions.get('window').width;

// Mapa de Labels para exibição amigável
const BODY_PART_KEYS: Record<string, string> = {
  weight: 'measurements.part.weight',
  chest: 'measurements.part.chest',
  waist: 'measurements.part.waist',
  abdomen: 'measurements.part.abdomen',
  hips: 'measurements.part.hips',
  arm_right: 'measurements.part.armRight',
  arm_left: 'measurements.part.armLeft',
  thigh_right: 'measurements.part.thighRight',
  thigh_left: 'measurements.part.thighLeft',
  calf_right: 'measurements.part.calfRight',
  calf_left: 'measurements.part.calfLeft',
};

function formatDateShort(d: Date | undefined, locale: string) {
  if (!d) return '-';
  return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
}

export default function MeasurementsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const ACCENT = theme.accent.color;
  const { t } = useI18n();
  const prefs = usePreferences();
  const insets = useSafeAreaInsets();

  // Theme Colors Object
  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    border: colors.border,
    primary: ACCENT,
    glowOrb1: colors.glowOrb1 || 'rgba(6,182,212,0.12)',
    glowOrb2: colors.glowOrb2 || 'rgba(59,130,246,0.10)',
  };

  // Estados de Dados
  const [loading, setLoading] = useState(true);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [dbMissing, setDbMissing] = useState(false);

  // Estados de Filtro
  const [filter, setFilter] = useState<'30' | '90' | '180' | 'all'>('30');
  const [selectedPart, setSelectedPart] = useState<string>('weight');

  const isWeight = selectedPart === 'weight';

  // Estado de UI
  const [selected, setSelected] = useState<any | null>(null);

  const isFocused = useIsFocused();
  useEffect(() => {
    if (isFocused) load();
  }, [isFocused]);

  // Animação ao mudar filtros
  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [filter, selectedPart]);

  const load = async () => {
    setLoading(true);
    try {
      const userId = requireUserId();
      const data = await database
        .get<BodyMeasurement>('body_measurements')
        .query(whereUserId(userId))
        .fetch();
      // Ordenar por data crescente
      // BodyMeasurement model now exposes `measuredAt` (getter `date` kept for compatibility)
      const sorted = [...data].sort(
        (a, b) => (a as any).measuredAt.getTime() - (b as any).measuredAt.getTime(),
      );
      setMeasurements(sorted as any);
    } catch (e) {
      console.error('Error loading body_measurements', e);
      const msg = String((e as any)?.message || e);
      if (msg.includes('no such table') || msg.includes('no such column')) {
        setDbMissing(true);
      }
    }
    setLoading(false);
  };

  // 1. Filtra por Data
  const filteredData = useMemo(() => {
    if (filter === 'all') return measurements;
    const days = Number(filter);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return measurements.filter((m) => m.date >= cutoff);
  }, [measurements, filter]);

  // 2. Prepara dados para o gráfico (Mapeia apenas a parte do corpo selecionada)
  const chartData = useMemo(() => {
    return filteredData
      .map((m) => {
        const mm: any = m;
        // suporta acesso tanto por snake_case quanto camelCase (ex: arm_right -> armRight)
        const toCamel = (s: string) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
        const rawVal = mm[selectedPart] ?? mm[toCamel(selectedPart)];
        const storedValue = Number(rawVal) || 0;
        const value = isWeight
          ? weightDisplayFromKg(storedValue, prefs.units)
          : lengthDisplayFromCm(storedValue, prefs.units);
        return {
          id: mm.id,
          date: mm.measuredAt || mm.date,
          value: value,
        };
      })
      .filter((d) => d.value > 0); // Remove dias onde essa medida não foi registrada
  }, [filteredData, selectedPart, prefs.units, isWeight]);

  // 3. Estatísticas do Período
  const stats = useMemo(() => {
    if (chartData.length === 0) return { current: 0, start: 0, diff: 0, maxVal: 1 };

    const values = chartData.map((d) => d.value);
    const maxVal = Math.max(...values);
    const current = values[values.length - 1]; // Último registro
    const start = values[0]; // Primeiro registro do período
    const diff = current - start;

    return { current, start, diff, maxVal: maxVal || 1 };
  }, [chartData]);

  const handleAddMeasurement = () => {
    // Aqui você navegaria para a tela de input
    router.push('/measurements/createmeasurement');
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: TC.bg }]}>
        <ActivityIndicator size="large" color={TC.primary} />
      </View>
    );
  }

  if (dbMissing) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: TC.bg }]}>
        <Text style={{ color: TC.text, padding: 16, textAlign: 'center' }}>
          {t('measurements.dbOutdatedTitle')}
        </Text>
        <Text style={{ color: TC.textSecondary, paddingHorizontal: 16, textAlign: 'center' }}>
          {t('measurements.dbOutdatedFix')}
        </Text>
        <TouchableOpacity
          style={[styles.ctaBtn, { marginTop: 16, backgroundColor: TC.primary }]}
          onPress={() =>
            showAppAlert({
              title: t('measurements.instructionsTitle'),
              message: t('measurements.instructionsMsg'),
            })
          }
        >
          <Text style={[styles.ctaText, { color: '#000' }]}>{t('measurements.resetDbCta')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: TC.bg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={TC.bg}
      />

      {/* GLOW ORBS */}
      <GlowOrb color={TC.glowOrb1} size={220} top={-60} right={-80} delay={0} />
      <GlowOrb color={TC.glowOrb2} size={260} bottom={100} left={-100} delay={500} />

      {/* --- HEADER --- */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: TC.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={[styles.iconBtn, { backgroundColor: TC.surface }]}
        >
          <MaterialIcons name="arrow-back" size={24} color={TC.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: TC.text }]}>{t('measurements.title')}</Text>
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
          style={[styles.iconBtn, { backgroundColor: TC.primary }]}
          onPress={handleAddMeasurement}
        >
          <MaterialIcons name="add" size={24} color="#000" />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        style={{ flex: 1, backgroundColor: TC.bg }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, backgroundColor: TC.bg }}
      >
        {/* --- FILTRO DE DATA --- */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.filterRow}>
          {['30', '90', '180', 'all'].map((f, i) => {
            const isSelected = filter === f;
            return (
              <Animated.View key={f} entering={FadeInDown.delay(150 + i * 30).springify()}>
                <TouchableOpacity
                  onPress={() => setFilter(f as any)}
                  style={[
                    styles.pill,
                    { backgroundColor: TC.surface, borderColor: TC.border },
                    isSelected && { backgroundColor: TC.primary, borderColor: TC.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: TC.textSecondary },
                      isSelected && { color: '#000', fontFamily: 'Poppins_700Bold' },
                    ]}
                  >
                    {f === 'all'
                      ? t('measurements.filter.all')
                      : t('measurements.filter.days', { count: Number(f) })}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </Animated.View>

        {/* --- BIG NUMBERS (RESUMO) --- */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
              {t('measurements.stats.current')}
            </Text>
            <Text style={[styles.statValue, { color: TC.primary }]}>
              {stats.current.toFixed(1)}{' '}
              <Text style={[styles.statUnit, { color: TC.textSecondary }]}>
                {isWeight ? unitSuffixWeight(prefs.units) : unitSuffixLength(prefs.units)}
              </Text>
            </Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: TC.card, borderColor: TC.border }]}>
            <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
              {t('measurements.stats.evolution', {
                period:
                  filter === 'all'
                    ? t('measurements.period.total')
                    : t('measurements.period.daysShort', { count: Number(filter) }),
              })}
            </Text>
            <Text style={[styles.statValue, { color: stats.diff > 0 ? '#EF5350' : '#66BB6A' }]}>
              {stats.diff > 0 ? '+' : ''}
              {stats.diff.toFixed(1)}{' '}
              <Text style={[styles.statUnit, { color: TC.textSecondary }]}>
                {isWeight ? unitSuffixWeight(prefs.units) : unitSuffixLength(prefs.units)}
              </Text>
            </Text>
          </View>
        </Animated.View>

        {/* --- FILTRO DE PARTE DO CORPO (CHIPS) --- */}
        <Animated.View
          entering={FadeInDown.delay(250).springify()}
          style={{ height: 50, marginBottom: SPACING.md }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: SPACING.md }}
          >
            {Object.keys(BODY_PART_KEYS).map((key, i) => {
              const isSelected = selectedPart === key;
              return (
                <Animated.View key={key} entering={FadeInDown.delay(300 + i * 25).springify()}>
                  <TouchableOpacity
                    onPress={() => setSelectedPart(key)}
                    style={[
                      styles.chip,
                      { backgroundColor: TC.card, borderColor: TC.border },
                      isSelected && { backgroundColor: TC.primary, borderColor: TC.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: TC.text },
                        isSelected && { color: '#000', fontFamily: 'Poppins_700Bold' },
                      ]}
                    >
                      {t(BODY_PART_KEYS[key])}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* --- GRÁFICO --- */}
        <Animated.View entering={FadeInDown.delay(350).springify()} style={styles.chartContainer}>
          {chartData.length === 0 ? (
            <View style={styles.emptyChart}>
              <View style={[styles.emptyIconContainer, { backgroundColor: TC.surface }]}>
                <MaterialIcons name="straighten" size={40} color={TC.border} />
              </View>
              <Text style={[styles.emptyText, { color: TC.textSecondary }]}>
                {t('measurements.empty.noRecords')}
              </Text>
              <TouchableOpacity
                style={[styles.ctaBtn, { backgroundColor: TC.primary }]}
                onPress={handleAddMeasurement}
              >
                <Text style={[styles.ctaText, { color: '#000' }]}>{t('measurements.add')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chartScroll}
            >
              {chartData.map((d, idx) => {
                const percent = d.value / stats.maxVal;
                const height = Math.max(10, percent * 200);
                const isCurrent = d.id === chartData[chartData.length - 1].id;

                return (
                  <TouchableOpacity
                    key={d.id}
                    onPress={() => setSelected(d)}
                    activeOpacity={0.8}
                    style={styles.barWrapper}
                  >
                    {isCurrent && (
                      <View style={[styles.peakBadge, { backgroundColor: TC.primary }]}>
                        <MaterialIcons name="flag" size={10} color="#000" />
                      </View>
                    )}

                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            height,
                            backgroundColor: isCurrent ? TC.primary : TC.border,
                            opacity: isCurrent ? 1 : 0.6,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barLabel, { color: TC.textSecondary }]}>
                      {formatDateShort(d.date, prefs.language)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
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
              {selected ? selected.date.toLocaleDateString(prefs.language) : ''}
            </Text>
            <View style={[styles.divider, { backgroundColor: TC.border }]} />

            <View style={styles.modalRow}>
              <Text style={[styles.modalLabel, { color: TC.textSecondary }]}>
                {t(BODY_PART_KEYS[selectedPart] ?? selectedPart)}
              </Text>
              <Text style={[styles.modalValue, { color: TC.primary }]}>
                {selected ? Number(selected.value).toFixed(1) : '-'}{' '}
                {isWeight ? unitSuffixWeight(prefs.units) : unitSuffixLength(prefs.units)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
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
  iconBtn: { padding: SPACING.sm, borderRadius: RADIUS.md, ...SHADOWS.sm },

  // Filtros Data
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
    zIndex: 10,
  },
  pill: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pillText: { fontSize: 13, fontFamily: 'Poppins_600SemiBold' },

  // Resumo
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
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

  // Chips
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    marginRight: SPACING.sm,
  },
  chipText: { fontSize: 13, fontFamily: 'Poppins_600SemiBold' },

  // Gráfico
  chartContainer: { height: 260, justifyContent: 'center', marginTop: SPACING.sm },
  chartScroll: { paddingHorizontal: SPACING.md, alignItems: 'flex-end' },
  emptyChart: { width: '100%', alignItems: 'center', justifyContent: 'center', height: 200 },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  emptyText: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
    fontFamily: 'Poppins_400Regular',
    textAlign: 'center',
  },
  ctaBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  ctaText: { fontFamily: 'Poppins_700Bold' },

  barWrapper: {
    alignItems: 'center',
    marginRight: SPACING.md,
    width: 40,
    justifyContent: 'flex-end',
  },
  peakBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  barTrack: { height: 200, justifyContent: 'flex-end', width: 40, alignItems: 'center' },
  barFill: { width: 12, borderRadius: RADIUS.sm },
  barLabel: { fontSize: 10, marginTop: SPACING.sm, fontFamily: 'Poppins_400Regular' },

  // Modal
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
  divider: { height: 1, marginVertical: SPACING.md },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  modalLabel: { fontSize: 16, fontFamily: 'Poppins_400Regular' },
  modalValue: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
});
