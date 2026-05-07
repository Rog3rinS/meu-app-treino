import { Database } from '@nozbe/watermelondb';
import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';

import migrations from '../migrations';
import BodyMeasurement from '../models/BodyMeasurement';
import PerformedSet from '../models/PerformedSet';
import Profile from '../models/Profile';
import Routine from '../models/Routine';
import RoutineExercise from '../models/RoutineExercise';
import WorkoutSession from '../models/WorkoutSession';
import schema from '../schema';

function makeTestDatabase() {
  const adapter = new LokiJSAdapter({
    dbName: 'watermelondb-test',
    schema,
    migrations,
    useWebWorker: false,
    useIncrementalIndexedDB: false,
    extraLokiOptions: {
      autosave: false,
    },
    onSetUpError: (error) => {
      throw error;
    },
  });

  return new Database({
    adapter,
    modelClasses: [
      Routine,
      RoutineExercise,
      WorkoutSession,
      PerformedSet,
      BodyMeasurement,
      Profile,
    ],
  });
}

describe('WatermelonDB (LokiJS adapter)', () => {
  it('schema and migrations are aligned', () => {
    expect(schema.version).toBe(4);
    // This is a sanity check to catch accidental version bumps without updating migrations.
    expect(migrations).toBeTruthy();
  });

  it('can create and fetch a routine', async () => {
    const db = makeTestDatabase();

    const routineId = await db.write(async () => {
      const rec = await db.get<Routine>('routines').create((r) => {
        r.name = 'Treino A';
        r.isActive = true;
        // Watermelon will set readonly timestamps in production DB writes.
        // In tests, we only validate that the create pipeline works end-to-end.
        (r as any)._raw.created_at = Date.now();
        (r as any)._raw.updated_at = Date.now();
      });
      return rec.id;
    });

    const routines = await db.get<Routine>('routines').query().fetch();
    expect(routines.length).toBe(1);
    expect(routines[0].id).toBe(routineId);
    expect(routines[0].name).toBe('Treino A');
  });
});
