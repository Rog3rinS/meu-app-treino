import FontAwesome from '@expo/vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DefaultTheme } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { AppState, InteractionManager, Text, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { AppAlertHost } from '../src/components/AppAlertHost';
import { LaunchLogoOverlay } from '../src/components/LaunchLogoOverlay';
import { claimLegacyOwnershipForUser } from '../src/db/claimLegacyOwnership';
import { I18nProvider, useI18n } from '../src/i18n';
import { useAuth } from '../src/services/auth';
import { reportError } from '../src/services/errorReporting';
import {
  cancelDailyWorkoutReminder,
  configureNotificationsOnce,
  scheduleDailyWorkoutReminder,
} from '../src/services/notifications';
import { hydratePreferences, usePreferences } from '../src/services/preferences';
import { setIsPro, useIsPro } from '../src/services/pro';
import { hydrateProFromSupabase } from '../src/services/proHydrator';
import { initSentry } from '../src/services/sentry';
import { syncIfPro } from '../src/services/sync';
import ThemeProvider, { THEMES, useTheme } from '../src/theme';

// Catch any errors thrown by the navigation tree.
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  // Best-effort reporting; avoid throwing inside the boundary.
  React.useEffect(() => {
    reportError(error, { scope: 'router-error-boundary' });
  }, [error]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <I18nProvider>
          <SafeFallbackScreen error={error} onRetry={retry} />
        </I18nProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  const [ready, setReady] = React.useState(false);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      setReady(true);
    }
  }, [loaded]);

  if (!loaded || !ready) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const auth = useAuth();
  const userId = auth.session?.user?.id ?? null;

  void colorScheme;

  const [showLaunch, setShowLaunch] = React.useState(true);

  React.useEffect(() => {
    initSentry();
  }, []);

  React.useEffect(() => {
    // Global handler for uncaught JS exceptions.
    // This complements expo-router ErrorBoundary (which only catches within the tree).
    const anyGlobal = global as any;
    const errorUtils = anyGlobal?.ErrorUtils;
    if (!errorUtils?.getGlobalHandler || !errorUtils?.setGlobalHandler) return;

    const previous = errorUtils.getGlobalHandler();
    errorUtils.setGlobalHandler((err: unknown, isFatal?: boolean) => {
      reportError(err, { scope: 'global-js-error', extra: { isFatal: !!isFatal } });
      if (typeof previous === 'function') {
        try {
          previous(err, isFatal);
        } catch {
          // ignore
        }
      }
    });

    return () => {
      // restore if possible
      try {
        errorUtils.setGlobalHandler(previous);
      } catch {
        // ignore
      }
    };
  }, []);

  React.useEffect(() => {
    // Hide native splash right after first render.
    // This keeps the experience smooth while we show the in-app logo animation.
    const t = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 50);
    return () => clearTimeout(t);
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    if (!auth.hydrated) return;
    if (!userId) return;

    // This can touch a lot of local DB rows; running it during navigation can cause UI stutter.
    const task = InteractionManager.runAfterInteractions(async () => {
      if (cancelled) return;
      try {
        const key = `@db_claimed_owner:v4:${userId}`;
        const already = await AsyncStorage.getItem(key);
        if (already !== '1') {
          await claimLegacyOwnershipForUser(userId);
          await AsyncStorage.setItem(key, '1');
        }
      } catch (e) {
        console.warn('[db] claim legacy ownership failed', e);
      }
    });

    return () => {
      cancelled = true;
      task.cancel?.();
    };
  }, [auth.hydrated, userId]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <I18nProvider>
          <AuthGate />
          <AuthSideEffects />
          <PreferencesSideEffects />
          <SyncSideEffects />
          <InnerNav />
          <AppAlertHost />
          <LaunchLogoOverlay visible={showLaunch} onDone={() => setShowLaunch(false)} />
        </I18nProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

function SafeFallbackScreen({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const theme = useTheme();
  const { t } = useI18n();

  const keyOrFallback = React.useCallback(
    (key: string, fallback: string) => {
      const value = t(key);
      return value === key ? fallback : value;
    },
    [t],
  );

  return (
    <React.Fragment>
      <Stack.Screen options={{ headerShown: false }} />
      <GestureHandlerRootView
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          backgroundColor: theme.colors.background,
        }}
      >
        <Text
          style={{
            color: theme.colors.text,
            fontSize: 20,
            fontWeight: '700',
            marginBottom: 8,
            textAlign: 'center',
          }}
        >
          {keyOrFallback('common.error', 'Erro')}
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: 14,
            marginBottom: 16,
            textAlign: 'center',
          }}
        >
          {keyOrFallback('error.unexpected', 'Ocorreu um erro inesperado.')}
        </Text>

        <TouchableOpacity
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel={keyOrFallback('common.retry', 'Tentar novamente')}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 12,
            backgroundColor: theme.accent.color,
          }}
        >
          <Text style={{ color: theme.colors.buttonText ?? '#000', fontWeight: '700' }}>
            {keyOrFallback('common.retry', 'Tentar novamente')}
          </Text>
        </TouchableOpacity>

        {__DEV__ ? (
          <Text
            selectable
            style={{
              marginTop: 16,
              color: theme.colors.textSecondary,
              fontSize: 12,
            }}
          >
            {error?.message}
          </Text>
        ) : null}
      </GestureHandlerRootView>
    </React.Fragment>
  );
}

function AuthGate() {
  const auth = useAuth();
  const router = useRouter();
  const segments = useSegments();

  React.useEffect(() => {
    if (!auth.hydrated) return;

    const inAuthRoute = segments[0] === 'auth';
    const isLoggedIn = !!auth.session?.user;

    if (!isLoggedIn && !inAuthRoute) {
      router.replace('/auth');
      return;
    }

    if (isLoggedIn && inAuthRoute) {
      // Always land on the Workout tab after login.
      // Using /(tabs) alone can restore a previously selected tab (e.g. Profile).
      router.replace('/');
    }
  }, [auth.hydrated, auth.session?.user, router, segments]);

  return null;
}

function AuthSideEffects() {
  const auth = useAuth();
  const userId = auth.session?.user?.id ?? null;

  React.useEffect(() => {
    if (!auth.hydrated) return;

    if (!userId) {
      setIsPro(false).catch(() => {});
      return;
    }

    hydrateProFromSupabase().catch((e) => {
      console.warn('[pro] hydrate failed', e);
    });
  }, [auth.hydrated, userId]);

  return null;
}

function SyncSideEffects() {
  const lastAttemptRef = React.useRef(0);
  const auth = useAuth();
  const isPro = useIsPro();

  const trySync = React.useCallback(async () => {
    const now = Date.now();
    // Throttle to avoid spam on rapid app-state changes
    if (now - lastAttemptRef.current < 30_000) return;

    // Don't start throttling unless we're actually eligible to sync.
    if (!auth.hydrated) return;
    if (!auth.session?.user) return;
    if (!isPro) return;

    lastAttemptRef.current = now;

    // Sync can be heavy; running it during navigation/animations can stutter and even
    // make screens appear partially rendered on slower devices.
    await new Promise<void>((resolve) => {
      const task = InteractionManager.runAfterInteractions(() => resolve());
      // If InteractionManager isn't available for some reason, just resolve.
      if (!task) resolve();
    });

    try {
      await syncIfPro();
    } catch (e) {
      // Auto-sync should be silent; manual sync in Settings shows UI feedback.
      console.warn('[sync] auto-sync failed', e);
    }
  }, [auth.hydrated, auth.session?.user, isPro]);

  React.useEffect(() => {
    // Sync as soon as PRO is known true for the logged-in user.
    if (!auth.hydrated) return;
    if (!auth.session?.user) return;
    if (!isPro) return;
    trySync();
  }, [auth.hydrated, auth.session?.user, isPro, trySync]);

  React.useEffect(() => {
    // Initial attempt shortly after mount
    const t = setTimeout(() => {
      trySync();
    }, 1500);

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        trySync();
      }
    });

    return () => {
      clearTimeout(t);
      sub.remove();
    };
  }, [trySync]);

  React.useEffect(() => {
    // Periodic auto-sync while eligible and app is open.
    if (!auth.hydrated) return;
    if (!auth.session?.user) return;
    if (!isPro) return;

    const interval = setInterval(() => {
      trySync();
    }, 120_000);

    return () => clearInterval(interval);
  }, [auth.hydrated, auth.session?.user, isPro, trySync]);

  return null;
}

function PreferencesSideEffects() {
  const prefs = usePreferences();
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    hydratePreferences().finally(() => {
      if (mounted) setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    configureNotificationsOnce();

    if (!prefs.pushEnabled || prefs.reminderTime === 'disabled') {
      cancelDailyWorkoutReminder();
      return;
    }
    scheduleDailyWorkoutReminder(prefs.reminderTime);
  }, [ready, prefs.pushEnabled, prefs.reminderTime]);

  return null;
}

function InnerNav() {
  const theme = useTheme();
  const navTheme = THEMES[theme.mode].nav ?? DefaultTheme;

  return (
    <NavThemeProvider value={navTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </NavThemeProvider>
  );
}
