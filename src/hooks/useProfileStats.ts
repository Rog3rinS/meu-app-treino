import { useEffect, useState } from 'react';
import { database } from '../db';
import { whereUserId } from '../db/ownership';
import { useAuth } from '../services/auth';

export function useProfileStats() {
  const { session } = useAuth();
  const userId = session?.user?.id ?? null;
  const [stats, setStats] = useState({
    completedWorkouts: 0,
    createdRoutines: 0,
    maxWeight: 0,
    maxWeightExerciseId: '' as string,
    maxWeightReps: 0,
    plannedSeries: 0, // Novo campo
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!userId) {
          setStats({
            completedWorkouts: 0,
            createdRoutines: 0,
            maxWeight: 0,
            maxWeightExerciseId: '',
            maxWeightReps: 0,
            plannedSeries: 0,
          });
          return;
        }

        // Contar rotinas e sessões
        const routinesCount = await database
          .get('routines')
          .query(whereUserId(userId))
          .fetchCount();
        const sessionsCount = await database
          .get('workout_sessions')
          .query(whereUserId(userId))
          .fetchCount();

        // Máxima carga registrada em performed_sets
        const performedSets = await database
          .get('performed_sets')
          .query(whereUserId(userId))
          .fetch();
        let maxWeight = 0;
        let maxWeightExerciseId = '';
        let maxWeightReps = 0;
        for (const ps of performedSets as any[]) {
          const raw = (ps as any)._raw || ps;
          const w = Number((ps as any).weightKg ?? raw.weight_kg ?? 0);
          if (!Number.isFinite(w) || w <= 0) continue;
          if (w > maxWeight) {
            maxWeight = w;
            maxWeightExerciseId = String(
              (ps as any).exerciseName ?? raw.exercise_name ?? '',
            ).trim();
            maxWeightReps = Number((ps as any).repsCount ?? raw.reps_count ?? 0);
          }
        }

        // Número aproximado de séries planejadas: soma das linhas de routine_exercises
        const routineExercisesCount = await database
          .get('routine_exercises')
          .query(whereUserId(userId))
          .fetchCount();

        setStats({
          completedWorkouts: sessionsCount,
          createdRoutines: routinesCount,
          maxWeight: Math.round(maxWeight),
          maxWeightExerciseId,
          maxWeightReps: Math.round(maxWeightReps || 0),
          plannedSeries: routineExercisesCount,
        });
      } catch (e) {
        console.error(e);
      }
    };

    fetchStats();

    // Subscribe to changes so stats update when user registra treinos
    const subs: any[] = [];
    try {
      if (userId) {
        subs.push(
          database.get('performed_sets').query(whereUserId(userId)).observe().subscribe(fetchStats),
        );
        subs.push(
          database
            .get('workout_sessions')
            .query(whereUserId(userId))
            .observe()
            .subscribe(fetchStats),
        );
        subs.push(
          database.get('routines').query(whereUserId(userId)).observe().subscribe(fetchStats),
        );
        subs.push(
          database
            .get('routine_exercises')
            .query(whereUserId(userId))
            .observe()
            .subscribe(fetchStats),
        );
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_e) {
      // observe may throw in some environments; ignore subscription errors
    }

    return () => {
      subs.forEach((s) => s && s.unsubscribe && s.unsubscribe());
    };
  }, [userId]);

  return stats;
}
