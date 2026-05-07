import { Q } from '@nozbe/watermelondb';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import { z } from 'zod';
import { getExerciseName } from '../../../src/constants/exercises';
import { database } from '../../../src/db';
import PerformedSet from '../../../src/db/models/PerformedSet';
import Routine from '../../../src/db/models/Routine';
import RoutineExercise from '../../../src/db/models/RoutineExercise';
import WorkoutSession from '../../../src/db/models/WorkoutSession';
import {
  bumpUpdatedAt,
  requireUserId,
  setOwnerAndTimestampsOnCreate,
  whereUserId,
} from '../../../src/db/ownership';
import { useI18n } from '../../../src/i18n';
import { showAppAlert } from '../../../src/services/appAlert';
import { reportError } from '../../../src/services/errorReporting';
import { usePreferences } from '../../../src/services/preferences';
import { performedSetToSaveSchema } from '../../../src/validation/schemas';

export const useSessionController = (sessionIdParam: string | string[]) => {
  const router = useRouter();
  const sessionId = Array.isArray(sessionIdParam) ? sessionIdParam[0] : sessionIdParam;
  const { t } = useI18n();
  const prefs = usePreferences();

  const [routine, setRoutine] = useState<Routine | null>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [volumeHistory, setVolumeHistory] = useState<
    { date: string; volume: number; exerciseName: string }[]
  >([]);
  const [isChartExpanded, setIsChartExpanded] = useState(true);
  const [allExercisesHistory, setAllExercisesHistory] = useState<
    { id: string; name: string; exerciseId?: string }[]
  >([]);
  const [selectedExercise, setSelectedExercise] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<number>(7);
  const [stats, setStats] = useState({
    totalVolume: 0,
    maxVolume: 0,
    avgVolume: 0,
    sessionsCount: 0,
  });
  const [dropdownOpen, setDropdownOpen] = useState<'exercise' | 'period' | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<{
    date: string;
    volume: number;
    exerciseName: string;
  } | null>(null);

  useEffect(() => {
    if (sessionId) loadSessionData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, prefs.language]);

  const loadSessionData = async () => {
    if (__DEV__) console.log('[Session] loadSessionData start', { sessionId });
    if (!sessionId) return;
    try {
      const userId = requireUserId();
      // Important: never load routines across accounts.
      // Using `find(id)` bypasses ownership filters and can show stale data from a previous user.
      const routineMatches = await database
        .get<Routine>('routines')
        .query(whereUserId(userId), Q.where('id', sessionId))
        .fetch();
      const routineFound = routineMatches[0] || null;
      if (!routineFound) {
        showAppAlert({ title: t('common.error'), message: t('session.errors.routineMissing') });
        router.back();
        return;
      }
      setRoutine(routineFound);

      const exercisesFound = await database
        .get<RoutineExercise>('routine_exercises')
        .query(
          whereUserId(userId),
          Q.where('routine_id', sessionId),
          Q.sortBy('order_index', Q.asc),
        )
        .fetch();

      const sessions = await database
        .get<WorkoutSession>('workout_sessions')
        .query(
          whereUserId(userId),
          Q.where('routine_id', sessionId),
          Q.sortBy('start_time', Q.desc),
        )
        .fetch();

      const isSameDay = (d1?: Date, d2?: Date) => {
        if (!d1 || !d2) return false;
        return (
          d1.getFullYear() === d2.getFullYear() &&
          d1.getMonth() === d2.getMonth() &&
          d1.getDate() === d2.getDate()
        );
      };
      const today = new Date();
      const currentSession = sessions.find((s) => isSameDay(s.startTime, today)) || null;

      let performedByExerciseCurrent: Record<string, any[]> = {};
      if (currentSession) {
        const performed = await database
          .get<PerformedSet>('performed_sets')
          .query(whereUserId(userId), Q.where('session_id', currentSession.id))
          .fetch();
        performedByExerciseCurrent = performed.reduce((acc: any, p) => {
          const key = p.exerciseName;
          if (!acc[key]) acc[key] = [];
          acc[key].push(p);
          return acc;
        }, {});
      }

      let performedByExerciseHistory: Record<string, any[]> = {};
      for (const s of sessions) {
        const perf = await database
          .get<PerformedSet>('performed_sets')
          .query(whereUserId(userId), Q.where('session_id', s.id))
          .fetch();
        if (perf && perf.some((p: any) => (p.repsCount || 0) > 0)) {
          performedByExerciseHistory = perf.reduce((acc: any, p: any) => {
            const key = p.exerciseName;
            if (!acc[key]) acc[key] = [];
            acc[key].push(p);
            return acc;
          }, {});
          break;
        }
      }

      const parsed = exercisesFound.map((ex) => ({
        id: ex.id,
        exerciseName: ex.exerciseName,
        observations: ex.observations,
        orderIndex: ex.orderIndex,
        seriesParsed: ex.setsConfig ? JSON.parse(ex.setsConfig) : [],
        _raw: ex,
        _performed: performedByExerciseCurrent[ex.id] || [],
        _performedHistory: performedByExerciseHistory[ex.id] || [],
        _sessionEditable: currentSession ? isSameDay(currentSession.startTime, today) : false,
        _sessionId: currentSession ? currentSession.id : null,
      }));

      setExercises(parsed);

      // Carregar histórico de volume com filtros
      const allHistoricalData: { date: string; volume: number; exerciseName: string }[] = [];
      const exerciseNames = new Set<string>();
      const recentSessions = sessions.slice(0, Math.max(7, 30)).reverse();

      for (const s of recentSessions) {
        const sets = await database
          .get<PerformedSet>('performed_sets')
          .query(whereUserId(userId), Q.where('session_id', s.id))
          .fetch();

        let totalVolume = 0;
        const volumeByExercise: Record<string, number> = {};

        sets.forEach((set: any) => {
          const weight = Number(set.weightKg ?? set._raw?.weight_kg ?? 0);
          const reps = Number(set.repsCount ?? set._raw?.reps_count ?? 0);
          const vol = weight * reps;
          totalVolume += vol;

          const exName = set.exerciseName || 'Unknown';
          exerciseNames.add(exName);
          volumeByExercise[exName] = (volumeByExercise[exName] || 0) + vol;
        });

        const sessionDate = s.startTime || new Date();
        const dateLabel = sessionDate.toLocaleDateString(prefs.language, {
          day: '2-digit',
          month: '2-digit',
        });

        // Total geral
        if (totalVolume > 0) {
          allHistoricalData.push({ date: dateLabel, volume: totalVolume, exerciseName: 'all' });
        }

        // Por exercício
        Object.entries(volumeByExercise).forEach(([exName, vol]) => {
          allHistoricalData.push({ date: dateLabel, volume: vol, exerciseName: exName });
        });
      }

      // Criar mapa de exercícios com nomes legíveis
      const exerciseMap = new Map<string, { exerciseId: string; name: string }>();
      exerciseMap.set('all', { exerciseId: 'all', name: t('common.all') });
      parsed.forEach((ex) => {
        const exerciseId = String(ex.exerciseName || '').trim();
        exerciseMap.set(ex.id, {
          exerciseId,
          name: exerciseId ? getExerciseName(t, exerciseId) : t('common.unknown'),
        });
      });

      const uniqueExercises = Array.from(exerciseNames)
        .map((id) => {
          if (id === 'all') return { id, name: t('common.all'), exerciseId: 'all' };
          const mapped = exerciseMap.get(id as any) as any;
          if (mapped && typeof mapped === 'object')
            return { id, name: mapped.name, exerciseId: mapped.exerciseId };
          return { id, name: t('common.unknown'), exerciseId: undefined };
        })
        .sort((a, b) => String(a.name).localeCompare(String(b.name)));

      setAllExercisesHistory(uniqueExercises);
      setVolumeHistory(allHistoricalData);

      // Calcular estatísticas
      const volumes = allHistoricalData
        .filter((d) => d.exerciseName === 'all')
        .map((d) => d.volume);
      const totalVol = volumes.reduce((a, b) => a + b, 0);
      const maxVol = Math.max(...volumes, 0);
      const avgVol = volumes.length > 0 ? totalVol / volumes.length : 0;

      setStats({
        totalVolume: totalVol,
        maxVolume: maxVol,
        avgVolume: avgVol,
        sessionsCount: volumes.length,
      });

      if (__DEV__) console.log('[Session] loaded exercises count', parsed.length);
    } catch (e) {
      console.error(e);
      showAppAlert({ title: t('common.error'), message: t('session.errors.loadFail') });
      router.back();
    }
  };

  const handleSetComplete = (
    exId: string,
    label: string | undefined,
    idx: number,
    w: string,
    r: string,
  ) => {
    if (!routine) {
      showAppAlert({ title: t('common.error'), message: t('session.errors.routineMissing') });
      return;
    }
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        const perf = [...(ex._performed || [])];
        const pIdx = perf.findIndex((p: any) => p.setIndex === idx);
        const valW = parseFloat(w || '0') || 0;
        const valR = parseInt(r || '0', 10) || 0;

        const newEntry = {
          exerciseName: exId,
          setIndex: idx,
          repsCount: valR,
          weightKg: valW,
          isDone: true,
          label,
        };
        if (pIdx >= 0) perf[pIdx] = newEntry;
        else perf.push(newEntry);
        return { ...ex, _performed: perf };
      }),
    );
    setHasUnsavedChanges(true);
  };

  const handleSetToggle = (
    exerciseId: string,
    label: string | undefined,
    setIndex: number,
    weight: string,
    reps: string,
    done: boolean,
  ) => {
    if (!routine) {
      showAppAlert({ title: t('common.error'), message: t('session.errors.routineMissing') });
      return;
    }
    if (__DEV__) {
      console.log('[useSessionController] handleSetToggle', {
        exerciseId,
        setIndex,
        weight,
        reps,
        done,
      });
    }
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const performed = [...(ex._performed || [])];
        const idx = performed.findIndex((p: any) => p.setIndex === setIndex);
        if (done) {
          const newEntry = {
            exerciseName: exerciseId,
            setIndex,
            repsCount: parseInt(reps || '0', 10) || 0,
            weightKg: parseFloat(weight || '0') || 0,
            isDone: true,
            label,
          };
          if (idx >= 0) performed[idx] = newEntry;
          else performed.push(newEntry);
        } else {
          if (idx >= 0) performed.splice(idx, 1);
        }
        if (__DEV__) {
          console.log(
            '[useSessionController] updated performed length',
            performed.length,
            'idx',
            idx,
          );
        }
        return { ...ex, _performed: performed };
      }),
    );
    setHasUnsavedChanges(true);
  };

  const toggleChart = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsChartExpanded(!isChartExpanded);
  };

  const getFilteredChartData = () => {
    return volumeHistory
      .filter((d) =>
        selectedExercise === 'all' ? d.exerciseName === 'all' : d.exerciseName === selectedExercise,
      )
      .slice(-selectedPeriod);
  };

  const handleFinish = async () => {
    if (!routine) {
      showAppAlert({ title: t('common.error'), message: t('session.errors.routineMissing') });
      return;
    }

    // Sem alterações: só sair (confirmação com visual do app)
    if (!hasUnsavedChanges) {
      showAppAlert({
        title: t('session.finish.title'),
        message: t('session.finish.noChanges'),
        buttons: [
          { text: t('session.finish.back'), style: 'default', onPress: () => router.back() },
        ],
      });
      return;
    }

    const confirmMessage = t('session.finish.confirmMsg');

    // Se já existe sessão hoje, evita o double popup e mostra direto o aviso de sessão registrada.
    let existingCompleted: WorkoutSession | undefined;
    try {
      const sessions = await database
        .get<WorkoutSession>('workout_sessions')
        .query(Q.where('routine_id', routine.id), Q.sortBy('start_time', Q.desc))
        .fetch();
      const today = new Date();
      const isSameDay = (d?: Date, ref?: Date) =>
        d &&
        ref &&
        d.getFullYear() === ref.getFullYear() &&
        d.getMonth() === ref.getMonth() &&
        d.getDate() === ref.getDate();
      existingCompleted = sessions.find(
        (s) => s.status === 'completed' && isSameDay(s.startTime, today),
      );
    } catch (e) {
      reportError(e, { scope: 'session.finish.precheckExisting' });
    }

    // Prepara dados a serem salvos
    const toSave: any[] = [];
    exercises.forEach((ex) => {
      (ex._performed || []).forEach((p: any) => {
        if (p.isDone) {
          const setIndex = Number(p.setIndex);
          const reps = Number(p.repsCount);
          const weight = Number(p.weightKg);
          toSave.push({
            exerciseName: ex.id,
            setIndex: Number.isFinite(setIndex) ? Math.max(0, Math.trunc(setIndex)) : 0,
            repsCount: Number.isFinite(reps) ? Math.max(0, Math.trunc(reps)) : 0,
            weightKg: Number.isFinite(weight) ? Math.max(0, weight) : 0,
            label: p.label,
          });
        }
      });
    });

    const validated = z.array(performedSetToSaveSchema).safeParse(toSave);
    if (!validated.success) {
      reportError(new Error('[session] invalid performed sets payload'), {
        scope: 'session.finish.validateSets',
        extra: { issues: validated.error.issues },
      });
      showAppAlert({ title: t('common.error'), message: t('common.unexpectedError') });
      return;
    }

    const validatedToSave = validated.data;

    const doUpdateExisting = async (sessionToUpdate: WorkoutSession) => {
      try {
        console.log('[Session] updating existing session', sessionToUpdate.id);
        const userId = requireUserId();
        await database.write(async () => {
          const old = await database
            .get<PerformedSet>('performed_sets')
            .query(Q.where('session_id', sessionToUpdate.id))
            .fetch();
          for (const o of old) await o.markAsDeleted();

          for (const p of validatedToSave) {
            await database.get<PerformedSet>('performed_sets').create((r) => {
              setOwnerAndTimestampsOnCreate(r, userId);
              r.session.set(sessionToUpdate as any);
              r.exerciseName = p.exerciseName;
              r.setIndex = p.setIndex;
              r.repsCount = p.repsCount;
              r.weightKg = p.weightKg;
              r.isDone = true;
              if (p.label) r.label = p.label;
            });
          }

          await sessionToUpdate.update((s) => {
            if (!s.userId) s.userId = userId;
            s.endTime = new Date();
            bumpUpdatedAt(s);
          });
          const routines = await database
            .get<Routine>('routines')
            .query(whereUserId(userId), Q.where('id', routine.id))
            .fetch();
          const rr = routines[0] || null;
          if (rr) {
            await rr.update((r) => {
              if (!r.userId) r.userId = userId;
              r.lastUsed = new Date();
              bumpUpdatedAt(r);
            });
          }
        });
        setHasUnsavedChanges(false);
        router.back();
      } catch (err) {
        reportError(err, { scope: 'session.finish.updateExisting' });
        showAppAlert({ title: t('common.error'), message: t('session.errors.updateFail') });
      }
    };

    const doCreateNew = async () => {
      try {
        console.log('[Session] creating new completed session, sets to save:', toSave.length);
        const userId = requireUserId();
        await database.write(async () => {
          const session = await database.get<WorkoutSession>('workout_sessions').create((s) => {
            setOwnerAndTimestampsOnCreate(s, userId);
            s.routine.set(routine);
            s.startTime = new Date();
            s.endTime = new Date();
            s.status = 'completed';
          });

          for (const p of validatedToSave) {
            await database.get<PerformedSet>('performed_sets').create((r) => {
              setOwnerAndTimestampsOnCreate(r, userId);
              r.session.set(session as any);
              r.exerciseName = p.exerciseName;
              r.setIndex = p.setIndex;
              r.repsCount = p.repsCount;
              r.weightKg = p.weightKg;
              r.isDone = true;
              if (p.label) r.label = p.label;
            });
          }

          const routines = await database
            .get<Routine>('routines')
            .query(whereUserId(userId), Q.where('id', routine.id))
            .fetch();
          const rr = routines[0] || null;
          if (rr) {
            await rr.update((r) => {
              if (!r.userId) r.userId = userId;
              r.lastUsed = new Date();
              bumpUpdatedAt(r);
            });
          }
        });

        setHasUnsavedChanges(false);
        router.back();
      } catch (err) {
        reportError(err, { scope: 'session.finish.createNew' });
        showAppAlert({ title: t('common.error'), message: t('session.errors.saveFail') });
      }
    };

    if (existingCompleted) {
      showAppAlert({
        title: t('session.existing.title'),
        message: t('session.existing.msg'),
        buttons: [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('session.existing.update'),
            style: 'default',
            onPress: () => doUpdateExisting(existingCompleted!),
          },
        ],
      });
      return;
    }

    showAppAlert({
      title: t('session.finish.title'),
      message: confirmMessage,
      buttons: [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.confirm'), style: 'default', onPress: doCreateNew },
      ],
    });
  };

  return {
    routine,
    exercises,
    volumeHistory,
    isChartExpanded,
    toggleChart,
    handleSetComplete,
    handleSetToggle,
    handleFinish,
    hasUnsavedChanges,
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
  };
};

export default useSessionController;
