import { MaterialIcons } from '@expo/vector-icons';
import { Q } from '@nozbe/watermelondb';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import { requireUserId, whereUserId } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { reportError } from '../../src/services/errorReporting';
import { useTheme } from '../../src/theme';

// Habilita animações no Android (compat)
// LayoutAnimation enabling is a no-op on New Architecture; removed to silence warnings.

function formatFriendlyDateTime(d?: Date) {
  if (!d) return '-';
  return d.toLocaleString();
}

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams();
  const sessionId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const { t } = useI18n();
  const themeCtx = useTheme();
  const colors = themeCtx.colors;
  const accentColor = themeCtx.accent.color;

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any | null>(null);
  const [setsGrouped, setSetsGrouped] = useState<Record<string, any[]>>({});
  const [routineName, setRoutineName] = useState<string>('Treino');

  useEffect(() => {
    if (!sessionId) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const load = async () => {
    setLoading(true);
    try {
      const userId = requireUserId();

      const matches = await database
        .get('workout_sessions')
        .query(whereUserId(userId), Q.where('id', sessionId))
        .fetch();
      const s = matches[0] ?? null;
      if (!s) {
        setSession(null);
        setSetsGrouped({});
        return;
      }
      setSession(s);

      // Busca performed_sets da sessão
      const performed = await database
        .get('performed_sets')
        .query(whereUserId(userId), Q.where('session_id', sessionId))
        .fetch();

      // Busca exercises/plano para resolver nomes (id -> name)
      const routineExercises = await database
        .get('routine_exercises')
        .query(whereUserId(userId))
        .fetch();
      const routineExerciseIdToExerciseId: Record<string, string> = {};
      routineExercises.forEach((re: any) => {
        const rawRe: any = re._raw || re;
        routineExerciseIdToExerciseId[String(re.id)] = String(
          re.exerciseName ?? rawRe.exercise_name ?? '',
        ).trim();
      });

      // Resolve nomes e agrupa por exercício
      const grouped: Record<string, any[]> = {};
      performed.forEach((p: any) => {
        const raw: any = (p as any)._raw || (p as any);
        const rawNameOrId = String(
          (p as any).exerciseName ??
            raw.exercise_name ??
            raw.exerciseName ??
            raw.exercise ??
            raw.exerciseId ??
            '',
        ).trim();
        const exerciseId =
          routineExerciseIdToExerciseId[String(rawNameOrId)] || String(rawNameOrId || '').trim();
        const resolved = exerciseId ? getExerciseName(t, exerciseId) : 'Desconhecido';
        if (!grouped[resolved]) grouped[resolved] = [];
        grouped[resolved].push(p);
      });

      setSetsGrouped(grouped);

      // Resolve nome da rotina a partir de routine_id quando possível
      try {
        const raw: any = (s as any)._raw || (s as any);
        const routineId =
          raw.routine_id || raw.routineId || ((s as any).routine && (s as any).routine.id) || null;
        if (routineId) {
          const rs = await database
            .get('routines')
            .query(whereUserId(userId), Q.where('id', routineId))
            .fetch();
          const rr: any = rs[0] ?? null;
          setRoutineName(((rr.name as string) || '').trim());
        }
      } catch {
        // ignore
      }
    } catch (e) {
      reportError(e, { scope: 'history.sessionDetail.load', extra: { sessionId } });
      showAppAlert({ title: t('common.error'), message: t('history.errors.loadFail') });
    }
    setLoading(false);
  };

  if (loading)
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={accentColor} />
      </SafeAreaView>
    );

  if (!session)
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <Text style={{ color: colors.text }}>{t('history.sessionNotFound')}</Text>
        </View>
      </SafeAreaView>
    );

  const items = Object.keys(setsGrouped).map((k) => ({ exercise: k, sets: setsGrouped[k] }));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={themeCtx.mode === 'dark' ? 'dark-content' : 'light-content'}
        backgroundColor={themeCtx.nav.card}
      />

      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: themeCtx.nav.card },
        ]}
      >
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/history/history'))}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.icon ?? colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {routineName || t('history.sessionFallbackTitle')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {formatFriendlyDateTime(session.startTime || session.date)}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => it.exercise}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.exerciseTitle, { color: accentColor }]}>{item.exercise}</Text>
            {item.sets.map((s: any, idx: number) => (
              <View key={idx} style={styles.setRow}>
                <Text style={[styles.setText, { color: colors.text }]}>
                  S
                  {Number.isFinite(s.setIndex ?? s.set_index)
                    ? Number(s.setIndex ?? s.set_index) + 1
                    : idx + 1}
                </Text>
                <Text style={[styles.setText, { color: colors.text }]}>
                  {s.weightKg ?? s.weight_kg ?? 0} kg
                </Text>
                <Text style={[styles.setText, { color: colors.text }]}>
                  {s.repsCount ?? s.reps_count ?? 0} reps
                </Text>
              </View>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={{ color: colors.textSecondary }}>
              Nenhuma série registrada nesta sessão.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontWeight: '600' },
  headerSubtitle: { fontSize: 12 },
  backBtn: { padding: 8, borderRadius: 12 },
  card: { padding: 12, borderRadius: 12, marginBottom: 12 },
  exerciseTitle: { fontWeight: '700', marginBottom: 8 },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  setText: { fontSize: 14 },
});
