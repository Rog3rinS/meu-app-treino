import { database } from '.';

export async function claimLegacyOwnershipForUser(userId: string): Promise<void> {
  // Best-effort: only assigns user_id when missing.
  // This prevents old pre-v4 data from becoming "orphaned".
  await database.write(async () => {
    const tables = [
      'routines',
      'routine_exercises',
      'workout_sessions',
      'performed_sets',
      'body_measurements',
    ] as const;

    const now = Date.now();

    for (const table of tables) {
      const rows = await database.get(table).query().fetch();
      for (const row of rows as any[]) {
        if (!row.userId) {
          await row.update((r: any) => {
            r.userId = userId;
            // Ensure reactive queries and sync see the change
            if (r._raw) r._raw.updated_at = now;
          });
        }
      }
    }

    // Ensure a profile row exists (id = userId) for local profile UI.
    try {
      await database.get('profiles').find(userId);
    } catch {
      await database.get('profiles').create((p: any) => {
        p._raw.id = userId;
        p.userId = userId;
        p._raw.created_at = now;
        p._raw.updated_at = now;
      });
    }
  });
}
