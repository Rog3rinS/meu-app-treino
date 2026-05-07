// Important: sync.ts imports the SQLite-backed database, which is not available in Jest.
// We mock it and test sync orchestration + RPC payloads without network calls.

const mockDbGet = jest.fn();
jest.mock('../../db', () => ({
  database: {
    get: (...args: any[]) => mockDbGet(...args),
  },
}));

const mockRpc = jest.fn();
jest.mock('../supabase', () => ({
  getSupabaseClient: () => ({
    rpc: mockRpc,
  }),
}));

const mockIsPro = jest.fn();
jest.mock('../pro', () => ({
  getIsProSnapshot: () => mockIsPro(),
}));

const mockSynchronize = jest.fn();
jest.mock(
  '@nozbe/watermelondb/sync',
  () =>
    ({
      synchronize: (args: any) => mockSynchronize(args),
    } as Partial<typeof import('@nozbe/watermelondb/sync')>),
);

// eslint-disable-next-line import/first
import { syncIfPro } from '../sync';

describe('syncIfPro', () => {
  beforeEach(() => {
    mockRpc.mockReset();
    mockIsPro.mockReset();
    mockSynchronize.mockReset();
    mockDbGet.mockReset();
  });

  it('returns null when not PRO', async () => {
    mockIsPro.mockReturnValue(false);
    await expect(syncIfPro()).resolves.toBeNull();
    expect(mockSynchronize).not.toHaveBeenCalled();
  });

  it('calls pull_changes and push_changes with expected payloads', async () => {
    mockIsPro.mockReturnValue(true);

    // Simulate that the pulled "created" routine already exists locally,
    // so sync should coerce it to "updated" and avoid Watermelon diagnostic spam.
    mockDbGet.mockImplementation((_table: string) => ({
      query: () => ({
        fetch: async () => [{ id: 'abc' }],
      }),
    }));

    mockRpc.mockImplementation(async (fnName: string, args: any) => {
      if (fnName === 'pull_changes') {
        expect(args).toEqual({ last_pulled_at: 0 });
        return {
          data: {
            changes: {
              routines: { created: [{ id: 'abc', name: 'X' }], updated: [], deleted: [] },
            },
            timestamp: 123,
          },
          error: null,
        };
      }

      if (fnName === 'push_changes') {
        expect(args).toEqual({ payload: { routines: { created: [], updated: [], deleted: [] } } });
        return { data: null, error: null };
      }

      throw new Error('unexpected rpc call: ' + fnName);
    });

    mockSynchronize.mockImplementation(async ({ pullChanges, pushChanges }: any) => {
      const pullRes = await pullChanges({ lastPulledAt: null, schemaVersion: 4, migration: null });
      expect(pullRes).toEqual({
        changes: {
          routines: { created: [], updated: [{ id: 'abc', name: 'X' }], deleted: [] },
        },
        timestamp: 123,
      });

      await pushChanges({
        changes: { routines: { created: [], updated: [], deleted: [] } },
        lastPulledAt: 123,
      });
    });

    const res = await syncIfPro();
    expect(res?.syncedAt).toEqual(expect.any(Number));
    expect(mockRpc).toHaveBeenCalled();
    expect(mockSynchronize).toHaveBeenCalled();
  });
});
