import { sentryCaptureException, sentryCaptureMessage } from './sentry';

type ErrorContext = {
  scope?: string;
  extra?: Record<string, unknown>;
};

function safeStringify(value: unknown) {
  try {
    return JSON.stringify(value);
  } catch {
    return '[unserializable]';
  }
}

export function reportError(error: unknown, context?: ErrorContext) {
  const scope = context?.scope ?? 'unknown';

  if (error instanceof Error) {
    sentryCaptureException(error, { scope, ...(context?.extra ?? {}) });
    console.error(`[error][${scope}]`, error.message, {
      name: error.name,
      stack: error.stack,
      extra: context?.extra,
    });
    return;
  }

  sentryCaptureMessage(`[error][${scope}] ${safeStringify(error)}`, context?.extra);
  console.error(`[error][${scope}]`, safeStringify(error), { extra: context?.extra });
}
