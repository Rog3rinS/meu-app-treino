import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useSyncExternalStore } from 'react';

import { setIsPro } from './pro';
import { clearSupabaseAuthLocal, getSupabaseClient } from './supabase';
import { websiteUrl } from './websiteUrl';

WebBrowser.maybeCompleteAuthSession();

type AuthState = {
  hydrated: boolean;
  session: Session | null;
};

let state: AuthState = {
  hydrated: false,
  session: null,
};

const listeners = new Set<() => void>();

function emit() {
  for (const l of Array.from(listeners)) l();
}

async function hydrateOnce() {
  if (state.hydrated) return;
  state = { ...state, hydrated: true };

  let supabase;
  try {
    supabase = getSupabaseClient();
  } catch (e) {
    // If Supabase isn't configured (missing EXPO_PUBLIC_*), treat as signed-out.
    console.warn('[auth] hydrate failed', e);
    state = { hydrated: true, session: null };
    emit();
    return;
  }

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    state = { hydrated: true, session: data.session ?? null };
  } catch (e) {
    const msg = typeof (e as any)?.message === 'string' ? (e as any).message : '';
    const isInvalidRefresh =
      msg.includes('Invalid Refresh Token') || msg.includes('Refresh Token Not Found');

    if (isInvalidRefresh) {
      // This is the common dev-time crash loop. Clear local session and continue signed-out.
      console.warn('[auth] Invalid refresh token, clearing local session');
      await clearSupabaseAuthLocal('hydrateOnce');
      state = { hydrated: true, session: null };
      emit();
      return;
    }

    // keep best-effort hydration
    console.warn('[auth] hydrate failed', e);
  } finally {
    emit();
  }

  // Keep in sync afterwards
  supabase.auth.onAuthStateChange((event, session) => {
    // Keep state in sync; invalid-refresh cases are handled by hydrateOnce / clearSupabaseAuthLocal.
    if (event === 'SIGNED_OUT') {
      state = { hydrated: true, session: null };
      emit();
      return;
    }
    state = { hydrated: true, session: session ?? null };
    emit();
  });
}

export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAuthSnapshot() {
  if (!state.hydrated) {
    // fire-and-forget
    hydrateOnce();
  }
  return state;
}

export function useAuth() {
  return useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthSnapshot);
}

export function getCurrentUser(): User | null {
  return state.session?.user ?? null;
}

export async function signInWithPassword(email: string, password: string) {
  if (!email?.trim()) throw new Error('[auth] Missing email');
  if (!password) throw new Error('[auth] Missing password');
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
  if (error) throw error;
  state = { hydrated: true, session: data.session ?? null };
  emit();
  return data;
}

export async function signUpWithPassword(email: string, password: string) {
  if (!email?.trim()) throw new Error('[auth] Missing email');
  if (!password) throw new Error('[auth] Missing password');

  // Keep an API compatible with future profile fields via user_metadata.
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      // After confirming, the website will deep-link into the app.
      emailRedirectTo: websiteUrl('/auth/confirm'),
    },
  });
  if (error) throw error;
  // session may be null if email confirmation is enabled
  state = { hydrated: true, session: data.session ?? null };
  emit();
  return data;
}

export async function signUpWithPasswordWithMetadata(
  email: string,
  password: string,
  metadata: Record<string, unknown>,
) {
  if (!email?.trim()) throw new Error('[auth] Missing email');
  if (!password) throw new Error('[auth] Missing password');

  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: metadata,
      // After confirming, the website will deep-link into the app.
      emailRedirectTo: websiteUrl('/auth/confirm'),
    },
  });

  if (error) throw error;
  state = { hydrated: true, session: data.session ?? null };
  emit();
  return data;
}

export async function signInWithGoogle() {
  const supabase = getSupabaseClient();
  const redirectTo = Linking.createURL('auth');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  if (error) throw error;
  if (!data?.url) throw new Error('[auth] Missing OAuth URL');

  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success' || !res.url) {
    // user canceled / dismissed
    return null;
  }

  const { data: sessionData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(
    res.url,
  );
  if (exchangeError) throw exchangeError;

  state = { hydrated: true, session: sessionData.session ?? null };
  emit();
  return sessionData;
}

export async function signOut() {
  try {
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) throw error;
  } catch (e) {
    const msg = typeof (e as any)?.message === 'string' ? (e as any).message : '';
    const isInvalidRefresh =
      msg.includes('Invalid Refresh Token') || msg.includes('Refresh Token Not Found');
    if (isInvalidRefresh) {
      await clearSupabaseAuthLocal('signOut');
    } else {
      throw e;
    }
  }
  state = { hydrated: true, session: null };

  // Ensure in-memory PRO state is cleared immediately on logout.
  setIsPro(false).catch(() => {});

  // Clear ALL user data on logout
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorage.multiRemove(['@gymbro:isPro', '@user_display_name']);
  } catch (e) {
    console.warn('[auth] Failed to clear storage on logout', e);
  }

  emit();
}
