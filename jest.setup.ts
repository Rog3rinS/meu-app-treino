// AsyncStorage is used widely; keep a consistent mock for tests.
jest.mock('@react-native-async-storage/async-storage', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@react-native-async-storage/async-storage/jest/async-storage-mock');
});

// Avoid Appearance subscriptions + async updates after test teardown.
jest.mock('./components/useColorScheme', () => ({
  useColorScheme: () => 'light',
}));

// Silence noisy warnings in tests unless explicitly asserted.
jest.spyOn(console, 'warn').mockImplementation(() => {});

// Silence WatermelonDB Loki adapter logs in tests.
const originalLog = console.log;
jest.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
  const first = args[0];
  if (typeof first === 'string' && first.includes('[🍉] [Loki]')) return;
  // Keep other logs for debugging failing tests.
  // eslint-disable-next-line no-console
  originalLog(...(args as Parameters<typeof console.log>));
});
