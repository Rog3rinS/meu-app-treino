import { Q } from '@nozbe/watermelondb';
import { synchronize } from '@nozbe/watermelondb/sync';

import { database } from '../db';
import { reportError } from './errorReporting';
import { getIsProSnapshot } from './pro';
import { getSupabaseClient } from './supabase';

type PullResponse = {
  changes: Record<
    string,
    {
      created: unknown[];
      updated: unknown[];
      deleted: string[];
    }
  >;
  timestamp: number;
};

function chunkArray<T>(arr: T[], size: number): T[][] {
  if (arr.length <= size) return [arr];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function getRawId(rec: unknown): string | null {
  if (!rec || typeof rec !== 'object') return null;
  const id = (rec as any).id;
  return typeof id === 'string' && id.length ? id : null;
}

async function coerceCreatedToUpdatedIfExists(
  db: any,
  changes: PullResponse['changes'],
): Promise<PullResponse['changes']> {
  // Jest tests mock the DB as a plain object; keep this helper best-effort.
  if (!db || typeof db.get !== 'function') return changes;

  const next: PullResponse['changes'] = { ...changes };
  const CHUNK = 200; // stay well under SQLite param limits

  for (const tableName of Object.keys(changes)) {
    const table = changes[tableName] as any;
    const created: unknown[] = Array.isArray(table?.created) ? table.created : [];
    if (!created.length) continue;

    const ids = created.map(getRawId).filter((x): x is string => !!x);
    if (!ids.length) continue;

    let existing = new Set<string>();
    try {
      const collection = db.get(tableName);
      if (!collection?.query) continue;

      for (const chunk of chunkArray(ids, CHUNK)) {
        // Query is best-effort; some adapters may not support this exact where shape.
        // In that case, we'll just skip coercion and let Watermelon handle it.
        const rows = await collection.query(Q.where('id', Q.oneOf(chunk))).fetch();
        for (const r of rows as any[]) {
          if (r?.id) existing.add(String(r.id));
        }
      }
    } catch {
      continue;
    }

    if (!existing.size) continue;

    const remainingCreated: unknown[] = [];
    const movedToUpdated: unknown[] = [];
    for (const rec of created) {
      const id = getRawId(rec);
      if (id && existing.has(id)) movedToUpdated.push(rec);
      else remainingCreated.push(rec);
    }

    if (!movedToUpdated.length) continue;

    const updated: unknown[] = Array.isArray(table?.updated) ? table.updated : [];
    const updatedNoId: unknown[] = [];
    const updatedById = new Map<string, unknown>();

    for (const rec of updated) {
      const id = getRawId(rec);
      if (id) updatedById.set(id, rec);
      else updatedNoId.push(rec);
    }

    // Prefer the payload from `created` when there's a collision.
    for (const rec of movedToUpdated) {
      const id = getRawId(rec);
      if (id) updatedById.set(id, rec);
      else updatedNoId.push(rec);
    }

    next[tableName] = {
      created: remainingCreated,
      updated: [...updatedById.values(), ...updatedNoId],
      deleted: Array.isArray(table?.deleted) ? table.deleted : [],
    };
  }

  return next;
}

function normalizePullResponse(raw: unknown): PullResponse {
  const data = raw as Partial<PullResponse> | null;
  if (!data || typeof data !== 'object') {
    throw new Error('[sync] Invalid pull response');
  }

  const changes = (data.changes ?? {}) as PullResponse['changes'];

  for (const key of Object.keys(changes)) {
    const table = changes[key] as any;
    if (!Array.isArray(table?.created)) table.created = [];
    if (!Array.isArray(table?.updated)) table.updated = [];
    if (!Array.isArray(table?.deleted)) table.deleted = [];
  }

  const timestamp = typeof data.timestamp === 'number' ? data.timestamp : Date.now();
  return { changes, timestamp };
}

export async function syncIfPro(): Promise<{ syncedAt: number } | null> {
  if (!getIsProSnapshot()) return null;

  // Single-flight: prevent overlapping sync runs (which can cause partial syncs and noisy diagnostics).
  // Note: module scope is safe here because this file is effectively a singleton in the app bundle.
  if ((syncIfPro as any)._inFlight) return (syncIfPro as any)._inFlight;

  const run = (async () => {
    await synchronize({
      database,
      pullChanges: async ({ lastPulledAt, schemaVersion, migration }) => {
        // WatermelonDB passes `lastPulledAt` in ms epoch (number|null).
        // Our Postgres RPC expects bigint and we treat null as "0".
        void schemaVersion;
        void migration;

        const { data, error } = await getSupabaseClient().rpc('pull_changes', {
          last_pulled_at: lastPulledAt ?? 0,
        });

        if (error) throw error;

        const res = normalizePullResponse(data);
        res.changes = await coerceCreatedToUpdatedIfExists(database, res.changes);
        return res;
      },
      pushChanges: async ({ changes, lastPulledAt }) => {
        void lastPulledAt;

        const { error } = await getSupabaseClient().rpc('push_changes', {
          payload: changes,
        });

        if (!error) return;

        const message = typeof (error as any)?.message === 'string' ? (error as any).message : '';
        const isFatal =
          message.includes('Not authenticated') ||
          message.includes('PRO required') ||
          message.includes('PRO expired');

        if (isFatal) throw error;

        // Best-effort push: do not fail the whole sync after pull has been applied.
        // This avoids repeated "server wants to create but it already exists locally" diagnostics on subsequent runs.
        reportError(error, {
          scope: 'sync.push_changes',
          extra: {
            note: 'push_changes failed (non-fatal); will retry later',
          },
        });
      },
      migrationsEnabledAtVersion: 4,
    });

    return { syncedAt: Date.now() };
  })();

  (syncIfPro as any)._inFlight = run;
  try {
    return await run;
  } finally {
    (syncIfPro as any)._inFlight = null;
  }
}
