/* eslint-disable @typescript-eslint/no-require-imports */

type SentryLike = {
  init: (opts: any) => void;
  captureException: (err: unknown, ctx?: any) => string | undefined;
  captureMessage: (msg: string, ctx?: any) => string | undefined;
  setTag?: (k: string, v: string) => void;
  setContext?: (k: string, v: any) => void;
};

let initialized = false;

function getSentry(): SentryLike | null {
  try {
    // Prefer sentry-expo when available.
    const expoMod = require('sentry-expo');
    if (expoMod?.init && expoMod?.Native) return expoMod as SentryLike;
    if (expoMod?.init) return expoMod as SentryLike;
  } catch {
    // ignore
  }

  try {
    const rnMod = require('@sentry/react-native');
    return rnMod as SentryLike;
  } catch {
    return null;
  }
}

export function initSentry(): void {
  if (initialized) return;

  const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
  if (!dsn) return;

  const Sentry = getSentry();
  if (!Sentry) return;

  try {
    Sentry.init({
      dsn,
      enableInExpoDevelopment: false,
      debug: __DEV__,
      tracesSampleRate: 0,
    });
    initialized = true;
  } catch {
    // no-op
  }
}

export function sentryCaptureException(error: unknown, context?: Record<string, unknown>) {
  const Sentry = getSentry();
  if (!Sentry) return;

  try {
    if (context) {
      Sentry.captureException(error, { extra: context });
    } else {
      Sentry.captureException(error);
    }
  } catch {
    // ignore
  }
}

export function sentryCaptureMessage(message: string, context?: Record<string, unknown>) {
  const Sentry = getSentry();
  if (!Sentry) return;

  try {
    if (context) {
      Sentry.captureMessage(message, { extra: context });
    } else {
      Sentry.captureMessage(message);
    }
  } catch {
    // ignore
  }
}
