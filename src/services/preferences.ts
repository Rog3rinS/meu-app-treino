import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type UnitSystem = 'metric' | 'imperial';
export type LanguageCode = 'pt-BR' | 'en' | 'es' | 'fr' | 'de';
export type FontSizePref = 'small' | 'normal' | 'large';
export type SexPref = 'male' | 'female';

export type PreferencesState = {
  units: UnitSystem;
  language: LanguageCode;
  fontSize: FontSizePref;
  sex: SexPref;
  pushEnabled: boolean;
  haptics: boolean;
  reminderTime: string; // 'HH:MM' or 'disabled'
};

export const PREF_KEYS = {
  units: '@gymbro:units',
  language: '@gymbro:language',
  fontSize: '@gymbro:fontSize',
  sex: '@gymbro:sex',
  pushEnabled: '@gymbro:pushEnabled',
  haptics: '@gymbro:haptics',
  reminderTime: '@gymbro:reminderTime',
  // legacy:
  weekStart: '@gymbro:weekStart',
} as const;

function normalizeDeviceLocaleToLanguageCode(locale: string): LanguageCode {
  const lower = locale.toLowerCase();
  if (lower.startsWith('pt')) return 'pt-BR';
  if (lower.startsWith('es')) return 'es';
  if (lower.startsWith('fr')) return 'fr';
  if (lower.startsWith('de')) return 'de';
  return 'en';
}

function getDeviceLanguageFallback(): LanguageCode {
  // Best-effort: prefer Expo Localization if present, then Intl, else English.
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
    const Localization = require('expo-localization') as {
      locale?: string;
      getLocales?: () => { languageTag?: string }[];
    };
    const tag = Localization?.getLocales?.()?.[0]?.languageTag ?? Localization?.locale ?? '';
    if (tag) return normalizeDeviceLocaleToLanguageCode(tag);
  } catch {
    // ignore
  }

  try {
    const tag = Intl.DateTimeFormat().resolvedOptions().locale;
    if (tag) return normalizeDeviceLocaleToLanguageCode(tag);
  } catch {
    // ignore
  }

  return 'en';
}

const DEFAULTS: PreferencesState = {
  units: 'metric',
  language: getDeviceLanguageFallback(),
  fontSize: 'small',
  sex: 'male',
  pushEnabled: true,
  haptics: true,
  reminderTime: '07:00',
};

function migrateSex(raw: string | null | undefined): SexPref | undefined {
  if (!raw) return undefined;
  if (raw === 'male' || raw === 'female') return raw;
  const lower = raw.toLowerCase();
  if (lower.startsWith('m') || lower.includes('masc')) return 'male';
  if (lower.startsWith('f') || lower.includes('fem')) return 'female';
  return undefined;
}

let state: PreferencesState = { ...DEFAULTS };
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  for (const l of Array.from(listeners)) l();
}

function parseBoolean(val: string | null | undefined, fallback: boolean) {
  if (val == null) return fallback;
  if (val === '1' || val === 'true') return true;
  if (val === '0' || val === 'false') return false;
  return fallback;
}

function migrateLanguage(raw: string | null | undefined): LanguageCode | undefined {
  if (!raw) return undefined;
  if (raw === 'pt-BR' || raw === 'en' || raw === 'es' || raw === 'fr' || raw === 'de') return raw;
  const lower = raw.toLowerCase();
  if (lower.includes('pt') || lower.includes('port')) return 'pt-BR';
  if (lower.includes('en') || lower.includes('eng')) return 'en';
  if (lower.includes('es') || lower.includes('spa') || lower.includes('españ')) return 'es';
  if (lower.includes('fr') || lower.includes('fra') || lower.includes('franç')) return 'fr';
  if (lower.includes('de') || lower.includes('ger') || lower.includes('deut')) return 'de';
  return undefined;
}

function migrateUnits(raw: string | null | undefined): UnitSystem | undefined {
  if (!raw) return undefined;
  if (raw === 'metric' || raw === 'imperial') return raw;
  if (raw.includes('kg')) return 'metric';
  if (raw.includes('lb')) return 'imperial';
  return undefined;
}

function migrateFontSize(raw: string | null | undefined): FontSizePref | undefined {
  if (!raw) return undefined;
  if (raw === 'small' || raw === 'normal' || raw === 'large') return raw;
  if (raw.toLowerCase().includes('pequ')) return 'small';
  if (raw.toLowerCase().includes('norm')) return 'normal';
  if (raw.toLowerCase().includes('gran')) return 'large';
  return undefined;
}

function migrateReminderTime(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  if (raw === 'Desativado') return 'disabled';
  return raw;
}

export async function hydratePreferences() {
  if (hydrated) return state;
  hydrated = true;

  try {
    const entries = await AsyncStorage.multiGet([
      PREF_KEYS.units,
      PREF_KEYS.language,
      PREF_KEYS.fontSize,
      PREF_KEYS.sex,
      PREF_KEYS.pushEnabled,
      PREF_KEYS.haptics,
      PREF_KEYS.reminderTime,
    ]);

    const map = Object.fromEntries(entries as any) as Record<string, string | null>;

    const units = migrateUnits(map[PREF_KEYS.units]);
    const storedLanguageRaw = map[PREF_KEYS.language];
    const language = migrateLanguage(storedLanguageRaw);
    const fontSize = migrateFontSize(map[PREF_KEYS.fontSize]);
    const sex = migrateSex(map[PREF_KEYS.sex]);

    state = {
      ...state,
      units: units ?? state.units,
      language: language ?? state.language,
      fontSize: fontSize ?? state.fontSize,
      sex: sex ?? state.sex,
      pushEnabled: parseBoolean(map[PREF_KEYS.pushEnabled], state.pushEnabled),
      haptics: parseBoolean(map[PREF_KEYS.haptics], state.haptics),
      reminderTime: migrateReminderTime(map[PREF_KEYS.reminderTime]) ?? state.reminderTime,
    };

    // Persist migrated canonical values (best-effort).
    const toPersist: [string, string][] = [];
    if (units && units !== map[PREF_KEYS.units]) toPersist.push([PREF_KEYS.units, units]);
    if (language && language !== storedLanguageRaw) toPersist.push([PREF_KEYS.language, language]);
    // First run: persist the device-derived default language so auth screens are stable.
    if (!storedLanguageRaw && !language) toPersist.push([PREF_KEYS.language, state.language]);
    if (fontSize && fontSize !== map[PREF_KEYS.fontSize])
      toPersist.push([PREF_KEYS.fontSize, fontSize]);
    if (sex && sex !== map[PREF_KEYS.sex]) toPersist.push([PREF_KEYS.sex, sex]);
    if (toPersist.length) await AsyncStorage.multiSet(toPersist);

    // Remove deprecated preference (best-effort)
    await AsyncStorage.removeItem(PREF_KEYS.weekStart);

    // Remove deprecated timer-related preferences (best-effort)
    await AsyncStorage.multiRemove(['@gymbro:sounds', '@gymbro:keepScreenOn']);
  } catch (e) {
    console.error('[preferences] hydrate failed', e);
  } finally {
    notify();
  }

  return state;
}

export function getPreferencesSnapshot() {
  return state;
}

export function subscribePreferences(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePreferences() {
  // Kick hydration once.
  if (!hydrated) {
    // fire-and-forget; initial render uses defaults, then updates.
    hydratePreferences();
  }

  return useSyncExternalStore(subscribePreferences, getPreferencesSnapshot, getPreferencesSnapshot);
}

async function persistKey(
  key: keyof PreferencesState,
  value: PreferencesState[keyof PreferencesState],
) {
  const storageKey = (PREF_KEYS as any)[key] as string | undefined;
  if (!storageKey) return;

  if (typeof value === 'boolean') {
    await AsyncStorage.setItem(storageKey, value ? '1' : '0');
    return;
  }
  await AsyncStorage.setItem(storageKey, String(value));
}

export async function setPreference<K extends keyof PreferencesState>(
  key: K,
  value: PreferencesState[K],
) {
  state = { ...state, [key]: value };
  notify();

  try {
    await persistKey(key, value);
  } catch (e) {
    console.error('[preferences] persist failed', { key, value, e });
  }
}

export function getFontScaleMultiplier(fontSize: FontSizePref) {
  switch (fontSize) {
    case 'small':
      return 0.92;
    case 'large':
      return 1.1;
    default:
      return 1.0;
  }
}

export function formatFontSizeLabel(fontSize: FontSizePref, language: LanguageCode) {
  if (language === 'en') {
    if (fontSize === 'small') return 'Small';
    if (fontSize === 'large') return 'Large';
    return 'Normal';
  }
  if (language === 'es') {
    if (fontSize === 'small') return 'Pequeño';
    if (fontSize === 'large') return 'Grande';
    return 'Normal';
  }
  if (language === 'fr') {
    if (fontSize === 'small') return 'Petit';
    if (fontSize === 'large') return 'Grand';
    return 'Normal';
  }
  if (language === 'de') {
    if (fontSize === 'small') return 'Klein';
    if (fontSize === 'large') return 'Groß';
    return 'Normal';
  }
  // pt-BR
  if (fontSize === 'small') return 'Pequeno';
  if (fontSize === 'large') return 'Grande';
  return 'Normal';
}

export function formatUnitsLabel(units: UnitSystem) {
  return units === 'imperial' ? 'lb / in' : 'kg / cm';
}

export function formatLanguageLabel(language: LanguageCode) {
  switch (language) {
    case 'en':
      return 'English';
    case 'es':
      return 'Español';
    case 'fr':
      return 'Français';
    case 'de':
      return 'Deutsch';
    default:
      return 'Português';
  }
}
