import { SupportedLocale, TRANSLATIONS } from '../index';

type Dict = Record<string, string>;

function keysOf(dict: Dict) {
  return Object.keys(dict).sort();
}

function diffKeys(base: string[], other: string[]) {
  const baseSet = new Set(base);
  const otherSet = new Set(other);
  const missing = base.filter((k) => !otherSet.has(k));
  const extra = other.filter((k) => !baseSet.has(k));
  return { missing, extra };
}

describe('i18n translations', () => {
  test('all locales have the same key set', () => {
    const locales = Object.keys(TRANSLATIONS) as SupportedLocale[];
    expect(locales.length).toBeGreaterThan(0);

    const baseLocale: SupportedLocale = 'en';
    const baseKeys = keysOf(TRANSLATIONS[baseLocale] as unknown as Dict);

    for (const locale of locales) {
      const localeKeys = keysOf(TRANSLATIONS[locale] as unknown as Dict);
      const { missing, extra } = diffKeys(baseKeys, localeKeys);

      expect({ locale, missing: missing.slice(0, 20), extra: extra.slice(0, 20) }).toEqual({
        locale,
        missing: [],
        extra: [],
      });
    }
  });

  test('common keys resolve to strings', () => {
    const required = ['common.ok', 'common.error', 'tabs.workout', 'history.title'];
    for (const [, dict] of Object.entries(TRANSLATIONS) as [string, Dict][]) {
      for (const key of required) {
        expect(typeof dict[key]).toBe('string');
        expect(dict[key].length).toBeGreaterThan(0);
      }
    }
  });
});
