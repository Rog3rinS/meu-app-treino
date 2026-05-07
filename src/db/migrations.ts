import { addColumns, createTable, schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';

export default schemaMigrations({
  migrations: [
    {
      toVersion: 4,
      steps: [
        addColumns({
          table: 'routines',
          columns: [{ name: 'user_id', type: 'string', isIndexed: true, isOptional: true }],
        }),
        addColumns({
          table: 'routine_exercises',
          columns: [{ name: 'user_id', type: 'string', isIndexed: true, isOptional: true }],
        }),
        addColumns({
          table: 'workout_sessions',
          columns: [{ name: 'user_id', type: 'string', isIndexed: true, isOptional: true }],
        }),
        addColumns({
          table: 'performed_sets',
          columns: [{ name: 'user_id', type: 'string', isIndexed: true, isOptional: true }],
        }),
        addColumns({
          table: 'body_measurements',
          columns: [
            { name: 'user_id', type: 'string', isIndexed: true, isOptional: true },
            // Keep parity with other synced tables
            { name: 'updated_at', type: 'number' },
          ],
        }),
        createTable({
          name: 'profiles',
          columns: [
            { name: 'user_id', type: 'string', isIndexed: true },
            { name: 'display_name', type: 'string', isOptional: true },
            { name: 'email', type: 'string', isOptional: true },
            { name: 'photo_uri', type: 'string', isOptional: true },
            { name: 'created_at', type: 'number' },
            { name: 'updated_at', type: 'number' },
          ],
        }),
      ],
    },
  ],
});
