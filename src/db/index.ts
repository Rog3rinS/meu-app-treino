import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import migrations from './migrations';
import BodyMeasurement from './models/BodyMeasurement';
import PerformedSet from './models/PerformedSet';
import Profile from './models/Profile';
import Routine from './models/Routine';
import RoutineExercise from './models/RoutineExercise';
import WorkoutSession from './models/WorkoutSession';
import schema from './schema';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  jsi: true,
  onSetUpError: (error) => {
    console.error('Erro ao iniciar banco:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Routine, RoutineExercise, WorkoutSession, PerformedSet, BodyMeasurement, Profile],
});
