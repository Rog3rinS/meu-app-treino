import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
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
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getExerciseName } from '../../src/constants/exercises';
import { useI18n } from '../../src/i18n';
import { usePreferences } from '../../src/services/preferences';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import { kgToLb, unitSuffixWeight } from '../../src/utils/units';
import { SessionChart } from './components/SessionChart';
import { SessionExerciseCard } from './components/SessionExerciseCard';
import { useSessionController } from './hooks/useSessionController';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ═══════════════════════════════════════════════════════════════════
// ANIMATED GLOW ORB - Same style as homepage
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

export default function RecordSessionScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const themeCtx = useTheme();
  const colors = themeCtx.colors;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const accent = themeCtx.accent;
  const prefs = usePreferences();
  const { t } = useI18n();

  const isLightMode = themeCtx.mode === 'purple' || themeCtx.mode === 'light';
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const isPurpleTheme = themeCtx.mode === 'purple';

  // Theme-aware colors (like homepage)
  const TC = {
    bg: colors.background,
    surface: colors.surface,
    card: colors.card,
    text: colors.text,
    textSecondary: colors.textSecondary,
    textMuted: colors.textTertiary,
    border: colors.border,
    primary: colors.primary || '#06b6d4',
    secondary: colors.secondary || '#3b82f6',
    glowOrb1: colors.glowOrb1 || 'rgba(6,182,212,0.12)',
    glowOrb2: colors.glowOrb2 || 'rgba(59,130,246,0.10)',
  };

  const unit = unitSuffixWeight(prefs.units);
  const volumeDisplay = (valueKg: number) =>
    prefs.units === 'imperial' ? kgToLb(valueKg) : valueKg;

  const {
    routine,
    exercises,
    isChartExpanded,
    toggleChart,
    handleSetComplete,
    handleSetToggle,
    handleFinish,
    allExercisesHistory,
    selectedExercise,
    setSelectedExercise,
    selectedPeriod,
    setSelectedPeriod,
    stats,
    dropdownOpen,
    setDropdownOpen,
    selectedPoint,
    setSelectedPoint,
    getFilteredChartData,
  } = useSessionController(id);

  if (!routine) return <View style={[styles.container, { backgroundColor: TC.bg }]} />;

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

      {/* Custom Header */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.header, { paddingTop: insets.top + 12, borderBottomColor: TC.border }]}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={[styles.backBtn, { backgroundColor: TC.surface }]}
        >
          <MaterialIcons name="arrow-back" size={22} color={TC.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerSubtitle, { color: TC.primary }]}>
            {t('session.activeLabel')}
          </Text>
          <Text style={[styles.headerTitle, { color: TC.text }]} numberOfLines={1}>
            {routine.name}
          </Text>
        </View>

        <TouchableOpacity onPress={handleFinish}>
          <LinearGradient
            colors={[TC.primary, TC.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.finishBtn}
          >
            <MaterialIcons name="check" size={22} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={true}
      >
        {/* === CARD DE GRÁFICO COM FILTROS === */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={[styles.chartCard, { backgroundColor: TC.card, borderColor: TC.border }]}
        >
          <TouchableOpacity style={styles.chartHeader} onPress={toggleChart} activeOpacity={0.7}>
            <View style={styles.chartTitleContainer}>
              <LinearGradient colors={[TC.primary, TC.secondary]} style={styles.chartIconBg}>
                <MaterialIcons name="trending-up" size={18} color="#fff" />
              </LinearGradient>
              <Text style={[styles.chartTitle, { color: TC.text }]}>
                {t('session.volumeProgression')}
              </Text>
            </View>
            <View style={[styles.expandBtn, { backgroundColor: TC.surface }]}>
              <MaterialIcons
                name={isChartExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                size={22}
                color={TC.textMuted}
              />
            </View>
          </TouchableOpacity>

          {isChartExpanded && (
            <View style={styles.chartBody}>
              {/* FILTROS */}
              <View style={styles.filtersRow}>
                {/* Filtro de Exercício */}
                <View style={styles.filterWrapper}>
                  <TouchableOpacity
                    style={[
                      styles.filterButton,
                      {
                        borderColor: TC.border,
                        backgroundColor: dropdownOpen === 'exercise' ? TC.surface : 'transparent',
                      },
                    ]}
                    onPress={() => setDropdownOpen(dropdownOpen === 'exercise' ? null : 'exercise')}
                  >
                    <Text style={[styles.filterButtonText, { color: TC.text }]}>
                      {selectedExercise === 'all'
                        ? t('common.all')
                        : (() => {
                            const found = allExercisesHistory.find(
                              (e) => e.id === selectedExercise,
                            );
                            const exerciseId = (found as any)?.exerciseId;
                            const label = exerciseId
                              ? getExerciseName(t, String(exerciseId))
                              : found?.name || t('session.filter.exercise');
                            return String(label).substring(0, 15);
                          })()}
                    </Text>
                    <MaterialIcons
                      name={dropdownOpen === 'exercise' ? 'arrow-drop-up' : 'arrow-drop-down'}
                      size={20}
                      color={TC.textMuted}
                    />
                  </TouchableOpacity>

                  {dropdownOpen === 'exercise' && (
                    <View
                      style={[
                        styles.dropdownMenu,
                        { backgroundColor: TC.surface, borderColor: TC.border },
                      ]}
                    >
                      <TouchableOpacity
                        style={[
                          styles.dropdownItem,
                          selectedExercise === 'all' && { backgroundColor: TC.primary + '20' },
                        ]}
                        onPress={() => {
                          setSelectedExercise('all');
                          setDropdownOpen(null);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            {
                              color: TC.text,
                              fontWeight: selectedExercise === 'all' ? '600' : '400',
                            },
                          ]}
                        >
                          {t('common.all')}
                        </Text>
                      </TouchableOpacity>
                      {allExercisesHistory.map((ex) => (
                        <TouchableOpacity
                          key={ex.id}
                          style={[
                            styles.dropdownItem,
                            selectedExercise === ex.id && { backgroundColor: TC.primary + '20' },
                          ]}
                          onPress={() => {
                            setSelectedExercise(ex.id);
                            setDropdownOpen(null);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              {
                                color: TC.text,
                                fontWeight: selectedExercise === ex.id ? '600' : '400',
                              },
                            ]}
                          >
                            {(ex as any)?.exerciseId
                              ? getExerciseName(t, String((ex as any).exerciseId))
                              : ex.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                {/* Filtro de Período */}
                <View style={[styles.filterWrapper, { marginLeft: 8 }]}>
                  <TouchableOpacity
                    style={[
                      styles.filterButton,
                      {
                        borderColor: TC.border,
                        backgroundColor: dropdownOpen === 'period' ? TC.surface : 'transparent',
                      },
                    ]}
                    onPress={() => setDropdownOpen(dropdownOpen === 'period' ? null : 'period')}
                  >
                    <Text style={[styles.filterButtonText, { color: TC.text }]}>
                      {t('session.periodDays', { count: selectedPeriod })}
                    </Text>
                    <MaterialIcons
                      name={dropdownOpen === 'period' ? 'arrow-drop-up' : 'arrow-drop-down'}
                      size={20}
                      color={TC.textMuted}
                    />
                  </TouchableOpacity>

                  {dropdownOpen === 'period' && (
                    <View
                      style={[
                        styles.dropdownMenu,
                        { backgroundColor: TC.surface, borderColor: TC.border },
                      ]}
                    >
                      {[7, 14, 30].map((period) => (
                        <TouchableOpacity
                          key={period}
                          style={[
                            styles.dropdownItem,
                            selectedPeriod === period && { backgroundColor: TC.primary + '20' },
                          ]}
                          onPress={() => {
                            setSelectedPeriod(period);
                            setDropdownOpen(null);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              {
                                color: TC.text,
                                fontWeight: selectedPeriod === period ? '600' : '400',
                              },
                            ]}
                          >
                            {t('session.periodDays', { count: period })}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              {/* ESTATÍSTICAS */}
              <View style={styles.statsRow}>
                <View style={[styles.statCard, { backgroundColor: TC.surface }]}>
                  <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
                    {t('session.stats.total')}
                  </Text>
                  <Text style={[styles.statValue, { color: TC.primary }]}>
                    {(volumeDisplay(stats.totalVolume) / 1000).toFixed(1)}k {unit}
                  </Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: TC.surface }]}>
                  <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
                    {t('session.stats.max')}
                  </Text>
                  <Text style={[styles.statValue, { color: TC.primary }]}>
                    {(volumeDisplay(stats.maxVolume) / 1000).toFixed(1)}k {unit}
                  </Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: TC.surface }]}>
                  <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
                    {t('session.stats.avg')}
                  </Text>
                  <Text style={[styles.statValue, { color: TC.primary }]}>
                    {(volumeDisplay(stats.avgVolume) / 1000).toFixed(1)}k {unit}
                  </Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: TC.surface }]}>
                  <Text style={[styles.statLabel, { color: TC.textSecondary }]}>
                    {t('session.stats.sessions')}
                  </Text>
                  <Text style={[styles.statValue, { color: TC.primary }]}>
                    {stats.sessionsCount}
                  </Text>
                </View>
              </View>

              {/* GRÁFICO */}
              <SessionChart
                data={getFilteredChartData()}
                accentColor={TC.primary}
                colors={colors}
                onPointSelected={(point: any) => setSelectedPoint(point)}
              />
            </View>
          )}
        </Animated.View>

        <View style={{ height: 24 }} />

        {/* === LISTA DE CARDS DE EXERCÍCIOS === */}
        {exercises.map((ex, index) => (
          <Animated.View
            key={ex.id || index}
            entering={FadeInDown.delay(150 + index * 50).springify()}
          >
            <SessionExerciseCard
              exercise={ex}
              index={index}
              colors={colors}
              accentColor={TC.primary}
              onSetComplete={handleSetComplete}
              onToggle={handleSetToggle}
            />
          </Animated.View>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* MODAL DE DETALHES DO PONTO - Fora do ScrollView */}
      {selectedPoint && (
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setSelectedPoint(null)}
          />
          <Animated.View
            entering={FadeIn.duration(200)}
            style={[styles.modalContent, { backgroundColor: TC.card }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: TC.text }]}>
                {t('session.pointDetails.title')}
              </Text>
              <TouchableOpacity onPress={() => setSelectedPoint(null)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={24} color={TC.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.modalRow}>
                <Text style={[styles.modalLabel, { color: TC.textSecondary }]}>
                  {t('session.pointDetails.date')}
                </Text>
                <Text style={[styles.modalValue, { color: TC.text }]}>{selectedPoint.date}</Text>
              </View>
              <View style={[styles.modalDivider, { backgroundColor: TC.border }]} />
              <View style={styles.modalRow}>
                <Text style={[styles.modalLabel, { color: TC.textSecondary }]}>
                  {t('session.pointDetails.totalVolume')}
                </Text>
                <Text
                  style={[
                    styles.modalValue,
                    { color: TC.primary, fontSize: 20, fontWeight: '700' },
                  ]}
                >
                  {(volumeDisplay(selectedPoint.volume) / 1000).toFixed(2)}k {unit}
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: SPACING.md,
    flexGrow: 1,
    paddingBottom: 100,
  },

  // Header customizado
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: 'Poppins_500Medium',
  },
  finishBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xs,
  },

  // Gráfico Card
  chartCard: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
  },
  chartTitleContainer: { flexDirection: 'row', alignItems: 'center' },
  chartIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  chartTitle: { fontSize: 16, fontFamily: 'Poppins_700Bold' },
  expandBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartBody: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },

  // Filtros
  filtersRow: { flexDirection: 'row', marginBottom: SPACING.md, gap: SPACING.sm },
  filterWrapper: { flex: 1, position: 'relative' },
  filterButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    minHeight: 40,
  },
  filterButtonText: { fontSize: 13, fontFamily: 'Poppins_500Medium', flex: 1 },
  dropdownMenu: {
    position: 'absolute',
    top: 45,
    left: 0,
    right: 0,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    zIndex: 100,
    elevation: 5,
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 0.5,
    borderBottomColor: '#00000010',
  },
  dropdownItemText: { fontSize: 12, fontFamily: 'Poppins_400Regular' },

  // Estatísticas
  statsRow: { flexDirection: 'row', marginBottom: SPACING.md, gap: SPACING.xs },
  statCard: {
    flex: 1,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: { fontSize: 10, fontFamily: 'Poppins_500Medium', marginBottom: 4 },
  statValue: { fontSize: 16, fontFamily: 'Poppins_700Bold' },

  // Modal de Detalhes
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  modalTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  closeBtn: { padding: 4 },
  modalBody: { paddingHorizontal: SPACING.md },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  modalLabel: { fontSize: 12, fontFamily: 'Poppins_500Medium' },
  modalValue: { fontSize: 16, fontFamily: 'Poppins_600SemiBold', textAlign: 'right' },
  modalDivider: { height: 1, backgroundColor: '#00000010', marginVertical: SPACING.sm },
});
