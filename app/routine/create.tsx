import { MaterialIcons } from '@expo/vector-icons';
import { Q } from '@nozbe/watermelondb';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  InteractionManager,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ExerciseEditCard, { SerieLabel, SerieTemplate } from '../../src/components/ExerciseEditCard';
import { ExerciseCatalogItem, getExerciseName } from '../../src/constants/exercises';
import { database } from '../../src/db';
import Routine from '../../src/db/models/Routine';
import RoutineExercise from '../../src/db/models/RoutineExercise';
import {
  bumpUpdatedAt,
  getUserId,
  requireUserId,
  setOwnerAndTimestampsOnCreate,
} from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { reportError } from '../../src/services/errorReporting';
import { useIsPro } from '../../src/services/pro';
import { SelectionStore } from '../../src/services/selectionStore';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';
import { createRoutineInputSchema } from '../../src/validation/schemas';
import { validate } from '../../src/validation/validate';

// ... (Interface TempExercise e restante das funções load/add/save mantidos iguais) ...
interface TempExercise {
  id: string;
  exerciseId: string;
  series: SerieTemplate[];
  observations: string;
}

export default function CreateRoutineScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const routineId = (params.id as string | undefined) ?? (params.routineId as string | undefined);
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const isPro = useIsPro();

  const maxExercises = isPro ? 15 : 8;
  const maxRoutines = isPro ? 10 : 5;

  const [routineName, setRoutineName] = useState('');
  const [exercises, setExercises] = useState<TempExercise[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const themeCtx = useTheme();
  const colors = themeCtx.colors;
  const accent = themeCtx.accent;

  // Aguarda a transição completar antes de renderizar o conteúdo completo
  useEffect(() => {
    const handle = InteractionManager.runAfterInteractions(() => {
      setIsReady(true);
    });
    return () => handle.cancel();
  }, []);

  useEffect(() => {
    if (routineId) {
      setIsEditing(true);
      loadRoutineData(routineId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routineId]);

  useEffect(() => {
    // Guard: limit routines for FREE users when creating a new routine.
    if (routineId) return;
    if (isPro) return;

    const userId = getUserId();
    if (!userId) return;

    let cancelled = false;
    (async () => {
      try {
        const routines = await database
          .get<Routine>('routines')
          .query(Q.where('user_id', userId), Q.where('is_active', true))
          .fetch();

        if (cancelled) return;
        if (routines.length >= maxRoutines) {
          showAppAlert({
            title: t('limits.routines.title'),
            message: t('limits.routines.message', {
              max: String(maxRoutines),
              proMax: String(10),
            }),
            buttons: [
              {
                text: t('common.ok'),
                style: 'cancel',
                onPress: () => (router.canGoBack() ? router.back() : router.replace('/(tabs)')),
              },
              { text: t('limits.upgradeCta'), onPress: () => router.push('/pro') },
            ],
          });
        }
      } catch (error) {
        // best-effort; do not block on unexpected errors
        reportError(error, { scope: 'routine.limit.routines.guard' });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [routineId, isPro, maxRoutines, router, t]);

  const loadRoutineData = async (id?: string) => {
    if (!id) return;
    try {
      const userId = requireUserId();
      const routines = await database
        .get<Routine>('routines')
        .query(Q.where('user_id', userId), Q.where('id', id))
        .fetch();
      const routine = routines[0];
      if (!routine) {
        if (router.canGoBack()) router.back();
        else router.replace('/(tabs)');
        return;
      }
      const relatedExercises = await database
        .get<RoutineExercise>('routine_exercises')
        .query(
          Q.where('user_id', userId),
          Q.where('routine_id', id),
          Q.sortBy('order_index', Q.asc),
        )
        .fetch();
      setRoutineName(routine.name);
      setExercises(
        relatedExercises.map((ex) => ({
          id: ex.id,
          exerciseId: ex.exerciseName,
          series: JSON.parse(ex.setsConfig ?? '[]') as SerieTemplate[],
          observations: ex.observations || '',
        })),
      );
    } catch (error) {
      reportError(error, { scope: 'routine.load', extra: { routineId: id } });
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    }
  };

  useFocusEffect(
    useCallback(() => {
      const selected = SelectionStore.getExercise();
      if (selected) addExercise(selected);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const addExercise = (catalogItem: ExerciseCatalogItem) => {
    if (exercises.length >= maxExercises) {
      showAppAlert({
        title: t('limits.exercises.title'),
        message: t('limits.exercises.message', {
          max: String(maxExercises),
          proMax: String(15),
        }),
        buttons: isPro
          ? [{ text: t('common.ok'), style: 'cancel' }]
          : [
              { text: t('common.ok'), style: 'cancel' },
              { text: t('limits.upgradeCta'), onPress: () => router.push('/pro') },
            ],
      });
      return;
    }

    const newEx: TempExercise = {
      id: catalogItem.id,
      exerciseId: catalogItem.id,
      series: [{ label: 'seriePrincipal' }],
      observations: '',
    };
    setExercises((prev) => [...prev, newEx]);
  };

  // ... (Funções move, remove, updateLabel, handleSave mantidas iguais) ...
  const moveExercise = (index: number, direction: 'up' | 'down') => {
    setExercises((prev) => {
      const newList = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newList.length) return prev;
      [newList[index], newList[targetIndex]] = [newList[targetIndex], newList[index]];
      return newList;
    });
  };
  const removeExercise = (index: number) => {
    setExercises((prev) => {
      const newEx = [...prev];
      newEx.splice(index, 1);
      return newEx;
    });
  };
  const updateSetLabel = (exIndex: number, setIndex: number, newLabel: SerieLabel) => {
    setExercises((prev) => {
      const newEx = [...prev];
      const exercise = { ...newEx[exIndex], series: [...newEx[exIndex].series] };
      exercise.series[setIndex] = { label: newLabel };
      newEx[exIndex] = exercise;
      return newEx;
    });
  };
  const handleSave = async () => {
    if (exercises.length > maxExercises) {
      showAppAlert({
        title: t('limits.exercises.title'),
        message: t('limits.exercises.message', {
          max: String(maxExercises),
          proMax: String(15),
        }),
        buttons: isPro
          ? [{ text: t('common.ok'), style: 'cancel' }]
          : [
              { text: t('common.ok'), style: 'cancel' },
              { text: t('limits.upgradeCta'), onPress: () => router.push('/pro') },
            ],
      });
      return;
    }

    const validation = validate(createRoutineInputSchema, {
      name: routineName,
      exercises: exercises.map((e) => ({
        exerciseId: e.exerciseId,
        series: e.series,
        observations: e.observations,
      })),
    });

    if (!validation.ok) {
      showAppAlert({ title: t('routine.missingNameTitle'), message: t('routine.missingNameMsg') });
      return;
    }
    try {
      if (!routineId && !isPro) {
        const userId = getUserId();
        if (userId) {
          const routines = await database
            .get<Routine>('routines')
            .query(Q.where('user_id', userId), Q.where('is_active', true))
            .fetch();
          if (routines.length >= maxRoutines) {
            showAppAlert({
              title: t('limits.routines.title'),
              message: t('limits.routines.message', {
                max: String(maxRoutines),
                proMax: String(10),
              }),
              buttons: [
                { text: t('common.ok'), style: 'cancel' },
                { text: t('limits.upgradeCta'), onPress: () => router.push('/pro') },
              ],
            });
            return;
          }
        }
      }

      const userId = requireUserId();
      await database.write(async () => {
        let routine: Routine;
        // Treat as update whenever a routineId is present (more robust than relying only on `isEditing`)
        if (routineId) {
          const routines = await database
            .get<Routine>('routines')
            .query(Q.where('user_id', userId), Q.where('id', routineId))
            .fetch();
          routine = routines[0] as any;
          if (!routine) {
            throw new Error('[routine] Not found for current user');
          }
          await routine.update((r) => {
            if (!r.userId) r.userId = userId;
            r.name = routineName;
            bumpUpdatedAt(r);
          });
          if (__DEV__) console.log(`Updated routine ${routine.id} - ${routineName}`);
          const oldExercises = await database
            .get<RoutineExercise>('routine_exercises')
            .query(Q.where('user_id', userId), Q.where('routine_id', routineId))
            .fetch();
          for (const oldEx of oldExercises) {
            await oldEx.markAsDeleted();
            if (__DEV__)
              console.log(
                `Marked routine_exercise ${oldEx.id} as deleted for routine ${routine.id}`,
              );
          }
        } else {
          routine = await database.get<Routine>('routines').create((r) => {
            setOwnerAndTimestampsOnCreate(r, userId);
            r.name = routineName;
            r.isActive = true;
            r.goal = t('routine.goal.hypertrophy');
          });
          if (__DEV__) console.log(`Created routine ${routine.id} - ${routineName}`);
        }
        for (let i = 0; i < exercises.length; i++) {
          const exData = exercises[i];
          await database.get<RoutineExercise>('routine_exercises').create((entry) => {
            setOwnerAndTimestampsOnCreate(entry, userId);
            entry.routine.set(routine);
            entry.exerciseName = exData.exerciseId;
            entry.orderIndex = i;
            entry.setsConfig = JSON.stringify(exData.series);
            entry.observations = exData.observations;
            if (__DEV__)
              console.log(
                `Created routine_exercise (temp id ${entry.id || '<pending>'}) for routine ${
                  routine.id
                } - ${exData.exerciseId}`,
              );
          });
        }
      });
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    } catch (e) {
      reportError(e, {
        scope: 'routine.save',
        extra: { routineId: routineId ?? null, isEditing, exercisesCount: exercises.length },
      });
      showAppAlert({ title: t('common.error'), message: t('routine.saveFailMsg') });
    }
  };

  const handleDeleteRoutine = useCallback(() => {
    if (!routineId) return;

    showAppAlert({
      title: t('home.routine.deleteTitle'),
      message: t('home.routine.deleteMessage', { name: routineName || '' }),
      buttons: [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const userId = requireUserId();
              await database.write(async () => {
                const routines = await database
                  .get<Routine>('routines')
                  .query(Q.where('user_id', userId), Q.where('id', routineId))
                  .fetch();

                const routine = routines[0] as Routine | undefined;
                if (!routine) return;

                const routineExercises = await database
                  .get<RoutineExercise>('routine_exercises')
                  .query(Q.where('user_id', userId), Q.where('routine_id', routineId))
                  .fetch();

                await database.batch(
                  ...routineExercises.map((m) => m.prepareMarkAsDeleted()),
                  routine.prepareMarkAsDeleted(),
                );
              });
              if (router.canGoBack()) router.back();
              else router.replace('/(tabs)');
            } catch (err) {
              reportError(err, { scope: 'routine.delete', extra: { routineId } });
              showAppAlert({ title: t('common.error'), message: t('common.unexpectedError') });
            }
          },
        },
      ],
    });
  }, [routineId, routineName, router, t]);

  // Tela de loading enquanto aguarda transição
  if (!isReady) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <StatusBar
          barStyle={themeCtx.mode === 'dark' ? 'light-content' : 'dark-content'}
          backgroundColor="transparent"
          translucent={true}
        />
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={accent.color} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={themeCtx.mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent={true}
      />
      <Stack.Screen options={{ headerShown: false }} />

      {/* === HEADER PREMIUM === */}
      <View
        style={[
          styles.fixedTopBar,
          {
            backgroundColor:
              themeCtx.mode === 'dark' ? 'rgba(10,10,10,0.95)' : 'rgba(255,255,255,0.95)',
            borderBottomColor: colors.borderSubtle ?? colors.border,
            paddingTop: insets.top + SPACING.md,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View>
              <Text style={[styles.headerGreeting, { color: colors.textSecondary }]}>
                {isEditing ? t('routine.header.editing') : t('routine.header.new')} 🎯
              </Text>
              <Text style={[styles.pageTitle, { color: colors.text }]}>
                {isEditing ? t('routine.title.edit') : t('routine.title.create')}
              </Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            {isEditing && routineId ? (
              <TouchableOpacity
                onPress={handleDeleteRoutine}
                style={[
                  styles.deleteBtn,
                  {
                    borderColor: colors.borderSubtle ?? colors.border,
                    backgroundColor: colors.surface,
                  },
                ]}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="delete" size={20} color={colors.error ?? colors.text} />
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: accent.color }]}
            >
              <MaterialIcons name="check" size={20} color="#000" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
        >
          {/* === CARD DO NOME === */}
          <Animated.View
            entering={FadeInDown.duration(220).delay(50)}
            style={[styles.nameCard, { backgroundColor: colors.card }]}
          >
            <View style={styles.nameCardHeader}>
              <MaterialIcons name="edit" size={20} color={accent.color} />
              <Text style={[styles.nameCardTitle, { color: colors.text }]}>
                {t('routine.nameLabel')}
              </Text>
            </View>
            <TextInput
              style={[
                styles.nameInput,
                {
                  backgroundColor: colors.surface,
                  color: colors.text,
                  borderColor: colors.borderSubtle ?? colors.border,
                },
              ]}
              placeholder={t('routine.namePlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={routineName}
              onChangeText={setRoutineName}
            />
          </Animated.View>

          {/* === SEÇÃO DE EXERCÍCIOS === */}
          {exercises.length > 0 && (
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                {t('routine.section.exercises')}
              </Text>
              <View
                style={[
                  styles.sectionLine,
                  { backgroundColor: colors.borderSubtle ?? colors.border },
                ]}
              />
              <View style={[styles.exerciseCountBadge, { backgroundColor: accent.color }]}>
                <Text style={styles.exerciseCountText}>{exercises.length}</Text>
              </View>
            </View>
          )}

          {exercises.map((ex, index) => (
            <Animated.View
              key={`${ex.id}-${index}`}
              entering={FadeInDown.duration(200).delay(80 + index * 30)}
            >
              <ExerciseEditCard
                exerciseId={ex.exerciseId}
                exerciseName={getExerciseName(t, ex.exerciseId)}
                series={ex.series}
                observations={ex.observations}
                isFirst={index === 0}
                isLast={index === exercises.length - 1}
                onMoveUp={() => moveExercise(index, 'up')}
                onMoveDown={() => moveExercise(index, 'down')}
                onRemove={() => removeExercise(index)}
                onAddSet={() => {
                  setExercises((prev) => {
                    const newEx = [...prev];
                    const lastLabel =
                      newEx[index].series[newEx[index].series.length - 1]?.label ||
                      'seriePrincipal';
                    newEx[index].series.push({ label: lastLabel });
                    return newEx;
                  });
                }}
                onRemoveSet={(setIndex) => {
                  setExercises((prev) => {
                    const newEx = [...prev];
                    if (newEx[index].series.length > 1) newEx[index].series.splice(setIndex, 1);
                    return newEx;
                  });
                }}
                onChangeLabel={(setIndex, newLabel) => updateSetLabel(index, setIndex, newLabel)}
                onChangeObservations={(text) => {
                  setExercises((prev) => {
                    const newEx = [...prev];
                    newEx[index].observations = text;
                    return newEx;
                  });
                }}
              />
            </Animated.View>
          ))}

          {/* BOTÃO: mostra CTA centralizado quando não há exercícios, senão botão no final da lista */}
          {exercises.length === 0 ? (
            <Animated.View entering={FadeIn.delay(150).duration(250)} style={styles.emptyState}>
              <View
                style={[
                  styles.emptyIconWrapper,
                  { backgroundColor: colors.surfaceElevated ?? colors.surface },
                ]}
              >
                <MaterialIcons name="fitness-center" size={48} color={accent.color} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {t('routine.emptyTitle')}
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                {t('routine.emptySubtitle')}
              </Text>
              <TouchableOpacity
                style={[styles.addButtonLarge, { backgroundColor: accent.color }]}
                onPress={() => {
                  if (exercises.length >= maxExercises) {
                    showAppAlert({
                      title: t('limits.exercises.title'),
                      message: t('limits.exercises.message', {
                        max: String(maxExercises),
                        proMax: String(15),
                      }),
                      buttons: isPro
                        ? [{ text: t('common.ok'), style: 'cancel' }]
                        : [
                            { text: t('common.ok'), style: 'cancel' },
                            { text: t('limits.upgradeCta'), onPress: () => router.push('/pro') },
                          ],
                    });
                    return;
                  }
                  router.push('/routine/select-exercise');
                }}
                activeOpacity={0.85}
              >
                <MaterialIcons name="add" size={22} color={colors.buttonText} />
                <Text style={[styles.addButtonTextLarge, { color: colors.buttonText }]}>
                  {t('routine.addExercise')}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ) : (
            <Animated.View
              entering={FadeInDown.duration(180).delay(100 + exercises.length * 20)}
              style={styles.addButtonContainer}
            >
              <TouchableOpacity
                style={[styles.addButton, { borderColor: colors.border }]}
                onPress={() => {
                  if (exercises.length >= maxExercises) {
                    showAppAlert({
                      title: t('limits.exercises.title'),
                      message: t('limits.exercises.message', {
                        max: String(maxExercises),
                        proMax: String(15),
                      }),
                      buttons: isPro
                        ? [{ text: t('common.ok'), style: 'cancel' }]
                        : [
                            { text: t('common.ok'), style: 'cancel' },
                            { text: t('limits.upgradeCta'), onPress: () => router.push('/pro') },
                          ],
                    });
                    return;
                  }
                  router.push('/routine/select-exercise');
                }}
                activeOpacity={0.8}
              >
                <MaterialIcons name="add" size={24} color={accent.color} />
                <Text style={[styles.addButtonText, { color: colors.text }]}>
                  {t('routine.addExercise')}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header Premium
  fixedTopBar: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: SPACING.md,
    padding: SPACING.xs,
  },
  headerGreeting: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    marginBottom: 2,
  },
  pageTitle: {
    fontSize: 22,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.5,
  },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },

  scrollContent: {
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },

  // Card do Nome
  nameCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  nameCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  nameCardTitle: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    marginLeft: SPACING.sm,
  },
  nameInput: {
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    borderWidth: 1,
  },

  // Seção de Exercícios
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 1.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    marginHorizontal: SPACING.md,
  },
  exerciseCountBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseCountText: {
    color: '#000',
    fontSize: 12,
    fontFamily: 'Poppins_700Bold',
  },

  // Botões de Adicionar
  addButtonContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: 'transparent',
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    width: '100%',
  },
  addButtonText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    marginLeft: SPACING.sm,
    letterSpacing: 0.5,
  },

  // Estado Vazio Premium
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: SPACING.xl,
  },
  emptyIconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    marginBottom: SPACING.xl,
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.7,
  },
  addButtonLarge: {
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    width: '100%',
    maxWidth: 280,
    ...SHADOWS.sm,
  },
  addButtonTextLarge: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    marginLeft: SPACING.sm,
    letterSpacing: 0.5,
  },
});
