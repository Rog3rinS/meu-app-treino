export type SiteLang = 'en' | 'pt-BR' | 'es' | 'fr' | 'de';

const SITE_LANGS: readonly SiteLang[] = ['en', 'pt-BR', 'es', 'fr', 'de'] as const;

export const SITE_LANG_COOKIE = 'site_lang' as const;

export function isSiteLang(value: unknown): value is SiteLang {
  return typeof value === 'string' && (SITE_LANGS as readonly string[]).includes(value);
}

export function normalizeSiteLang(value: string | null | undefined): SiteLang | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (isSiteLang(trimmed)) return trimmed;

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('pt')) return 'pt-BR';
  if (lower.startsWith('es')) return 'es';
  if (lower.startsWith('fr')) return 'fr';
  if (lower.startsWith('de')) return 'de';
  if (lower.startsWith('en')) return 'en';
  return null;
}

export function detectSiteLang(acceptLanguageHeader: string | null | undefined): SiteLang {
  const header = (acceptLanguageHeader ?? '').trim();
  if (!header) return 'en';

  // RFC 9110-ish: `Accept-Language: de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7`
  // We pick the highest-q supported language, preserving order on ties.
  const parts = header
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part, index) => {
      const [rangeRaw, ...params] = part.split(';').map((s) => s.trim());
      const range = rangeRaw ?? '';
      let q = 1;
      for (const p of params) {
        const [k, v] = p.split('=').map((s) => s.trim());
        if (k === 'q' && v) {
          const parsed = Number(v);
          if (!Number.isNaN(parsed)) q = parsed;
        }
      }
      return { range, q, index };
    })
    .filter((p) => p.range !== '*')
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  for (const p of parts) {
    const normalized = normalizeSiteLang(p.range);
    if (normalized) return normalized;
  }

  return 'en';
}

export function resolveSiteLang(params: {
  acceptLanguageHeader?: string | null;
  cookieLang?: string | null;
}): SiteLang {
  const fromCookie = normalizeSiteLang(params.cookieLang ?? null);
  if (fromCookie) return fromCookie;
  return detectSiteLang(params.acceptLanguageHeader ?? null);
}
