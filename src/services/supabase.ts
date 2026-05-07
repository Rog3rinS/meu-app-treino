import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

// Use an explicit storage key so we can reliably clear corrupt sessions.
export const SUPABASE_AUTH_STORAGE_KEY = '@neverdropsupabase:auth';

function requireEnv(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(
      `[supabase] Missing env var ${name}. Add it to your Expo env (e.g. .env) as EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY.`,
    );
  }
  return value;
}

export function getSupabaseClient() {
  if (client) return client;

  const supabaseUrl = requireEnv('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL);
  const supabaseAnonKey = requireEnv(
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  );

  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      storageKey: SUPABASE_AUTH_STORAGE_KEY,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  return client;
}

function isInvalidRefreshTokenError(err: unknown): boolean {
  const msg = (err as any)?.message;
  if (typeof msg !== 'string') return false;
  return msg.includes('Invalid Refresh Token') || msg.includes('Refresh Token Not Found');
}

/**
 * Clears local Supabase auth state without requiring a valid refresh token.
 * This prevents the "Invalid Refresh Token" error from repeating on every app start.
 */
export async function clearSupabaseAuthLocal(reason?: string): Promise<void> {
  try {
    const c = getSupabaseClient();
    // Use local scope to avoid network calls that may fail when refresh token is invalid.
    // @ts-ignore - scope typing can vary across supabase-js versions
    await c.auth.signOut({ scope: 'local' });
  } catch (e) {
    // best-effort
    if (__DEV__) console.warn('[supabase] signOut(local) failed', reason, e);
  }

  // Remove current storage key
  try {
    await AsyncStorage.removeItem(SUPABASE_AUTH_STORAGE_KEY);
  } catch {
    // ignore
  }

  // Best-effort cleanup of legacy keys (default supabase-js key contains "auth-token").
  try {
    const keys = await AsyncStorage.getAllKeys();
    const legacy = keys.filter((k) => k.includes('auth-token') || k.includes('supabase.auth'));
    if (legacy.length) await AsyncStorage.multiRemove(legacy);
  } catch {
    // ignore
  }
}

export async function getSupabaseAccessToken(): Promise<string | null> {
  try {
    const { data, error } = await getSupabaseClient().auth.getSession();
    if (error) throw error;
    return data.session?.access_token ?? null;
  } catch (e) {
    if (isInvalidRefreshTokenError(e)) {
      await clearSupabaseAuthLocal('getSupabaseAccessToken');
      return null;
    }
    throw e;
  }
}

/**
 * Like `auth.getSession()`, but auto-recovers from invalid refresh token state.
 * Returns null when the local session is corrupt/expired and was cleared.
 */
export async function getSupabaseSessionSafe(): Promise<Session | null> {
  try {
    const { data, error } = await getSupabaseClient().auth.getSession();
    if (error) throw error;
    return data.session ?? null;
  } catch (e) {
    if (isInvalidRefreshTokenError(e)) {
      await clearSupabaseAuthLocal('getSupabaseSessionSafe');
      return null;
    }
    throw e;
  }
}
