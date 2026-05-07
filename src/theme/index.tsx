import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme } from '@react-navigation/native';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '../services/auth';
import { useIsPro } from '../services/pro';

export type ThemeMode = 'light' | 'dark' | 'purple';

// Theme presets para PRO
export const THEME_PRESETS = [
  {
    id: 'default',
    name: 'Never Drop',
    description: 'Tema escuro com cyan/azul',
    isPro: false,
    preview: {
      primary: '#06b6d4',
      secondary: '#3b82f6',
      bg: '#0a0a0f',
    },
  },
  {
    id: 'purple',
    name: 'Purple Edition',
    description: 'Tema claro com destaque roxo',
    isPro: true,
    preview: {
      primary: '#9333ea',
      secondary: '#a855f7',
      bg: '#faf8fc',
    },
  },
] as const;

export type ThemePreset = (typeof THEME_PRESETS)[number]['id'];

export const ACCENTS = [
  { id: 'ice_blue', color: '#5AC8FA', name: 'Ice Blue', isPro: false },
  { id: 'cyber_cyan', color: '#00F5D4', name: 'Cyber Cyan', isPro: true },
  { id: 'legacy_gold', color: '#FFD700', name: 'Legacy Gold', isPro: true },
  { id: 'ultra_violet', color: '#D0BCFF', name: 'Ultra Violet', isPro: true },
  { id: 'red_alert', color: '#FF453A', name: 'Red Alert', isPro: true },
  { id: 'solar_orange', color: '#FF8C42', name: 'Solar Orange', isPro: true },
  { id: 'deep_pink', color: '#FF49A8', name: 'Deep Pink', isPro: true },
  { id: 'toxic_green', color: '#4ADE80', name: 'Toxic Green', isPro: true },
  { id: 'electric_purple', color: '#BF5AF2', name: 'Electric Purple', isPro: true },
];

// Design tokens para espaçamentos e tipografia consistente
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  }),
};

export const THEMES: Record<ThemeMode, any> = {
  light: {
    nav: {
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        card: '#FFFFFF',
        text: '#000000',
      },
    },
    colors: {
      background: '#F2F2F7',
      surface: '#FFFFFF',
      surfaceElevated: '#FFFFFF',
      text: '#1D1D1F',
      textSecondary: 'rgba(0,0,0,0.55)',
      textTertiary: 'rgba(0,0,0,0.35)',
      border: '#E5E5EA',
      borderSubtle: 'rgba(0,0,0,0.08)',
      card: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardGradientStart: '#FFFFFF',
      cardGradientEnd: '#F5F5F7',
      icon: '#1D1D1F',
      iconMuted: 'rgba(0,0,0,0.4)',
      buttonBg: '#FFFFFF',
      buttonText: '#000000',
      overlay: 'rgba(0,0,0,0.4)',
      success: '#34C759',
      warning: '#FF9500',
      error: '#FF3B30',
    },
  },
  dark: {
    nav: {
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        card: '#1C1C1E',
        text: '#FFFFFF',
      },
    },
    colors: {
      // iOS-style dark mode - True black OLED friendly
      background: '#0a0a0f',
      surface: '#12121a',
      surfaceElevated: '#1a1a24',
      text: '#FFFFFF',
      textSecondary: 'rgba(255,255,255,0.60)',
      textTertiary: 'rgba(255,255,255,0.38)',
      border: 'rgba(255,255,255,0.08)',
      borderSubtle: 'rgba(255,255,255,0.10)',
      card: '#1a1a24',
      cardBg: '#1a1a24',
      cardGradientStart: '#1a1a24',
      cardGradientEnd: '#1a1a24',
      icon: '#FFFFFF',
      iconMuted: 'rgba(255,255,255,0.45)',
      buttonBg: '#06b6d4',
      buttonText: '#FFFFFF',
      overlay: 'rgba(0,0,0,0.75)',
      success: '#30D158',
      warning: '#FF9F0A',
      error: '#FF453A',
      // Homepage specific - Never Drop theme (cores ESTÁTICAS cyan/blue)
      primary: '#06b6d4',
      secondary: '#3b82f6',
      accent: '#06b6d4',
      inputBg: '#15151e',
      cardSurface: '#1a1a24',
      // GlowOrbs estáticos - cyan/blue do Never Drop
      glowOrb1: 'rgba(6,182,212,0.12)',
      glowOrb2: 'rgba(59,130,246,0.10)',
      glowOrb3: 'rgba(6,182,212,0.08)',
      // Gradiente de fundo (não usado no dark, mas definido)
      bgGradient: false,
      bgGradientColors: ['#0a0a0f', '#0a0a0f'],
    },
  },
  purple: {
    nav: {
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        card: '#ffffff',
        text: '#1a1025',
        background: '#faf8fc',
      },
    },
    colors: {
      // Purple Edition - Tema CLARO com destaque ROXO (igual Never Drop faz com cyan)
      background: '#faf8fc',
      surface: '#ffffff',
      surfaceElevated: '#ffffff',
      text: '#1a1025',
      textSecondary: 'rgba(26,16,37,0.65)',
      textTertiary: 'rgba(26,16,37,0.45)',
      border: 'rgba(168,85,247,0.15)',
      borderSubtle: 'rgba(168,85,247,0.08)',
      card: '#ffffff',
      cardBg: '#ffffff',
      cardGradientStart: '#ffffff',
      cardGradientEnd: '#f8f5fc',
      icon: '#1a1025',
      iconMuted: 'rgba(26,16,37,0.50)',
      buttonBg: '#9333ea',
      buttonText: '#FFFFFF',
      overlay: 'rgba(26,16,37,0.5)',
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      // Purple-specific accent colors (destaque como cyan no Never Drop)
      primary: '#9333ea',
      secondary: '#a855f7',
      accent: '#7c3aed',
      // Homepage specific
      inputBg: '#f5f0fa',
      cardSurface: '#ffffff',
      // GlowOrbs ROXOS que se destacam no fundo claro (como cyan no escuro)
      glowOrb1: 'rgba(147,51,234,0.18)',
      glowOrb2: 'rgba(168,85,247,0.14)',
      glowOrb3: 'rgba(124,58,237,0.12)',
      // Sem gradiente - fundo sólido claro
      bgGradient: false,
      bgGradientColors: ['#faf8fc', '#faf8fc'],
    },
  },
};

type ThemeContextType = {
  mode: ThemeMode;
  accent: (typeof ACCENTS)[number];
  preset: ThemePreset;
  colors: any;
  nav: any;
  setMode: (m: ThemeMode) => void;
  setAccent: (a: (typeof ACCENTS)[number]) => void;
  setPreset: (p: ThemePreset) => void;
};

const DEFAULT_ACCENT = ACCENTS[0];

const THEME_STORAGE_LEGACY = {
  mode: '@gymbro:themeMode',
  accent: '@gymbro:accentId',
  preset: '@gymbro:themePreset',
} as const;

const THEME_STORAGE_MIGRATED_FLAG = '@gymbro:themeStorage:userScoped:migrated';

function getThemeStorageKeys(userId: string | null) {
  if (userId) {
    return {
      mode: `@gymbro:themeMode:${userId}`,
      accent: `@gymbro:accentId:${userId}`,
      preset: `@gymbro:themePreset:${userId}`,
    } as const;
  }
  return THEME_STORAGE_LEGACY;
}

async function migrateLegacyThemeToUserIfNeeded(userId: string) {
  try {
    const alreadyMigrated = await AsyncStorage.getItem(THEME_STORAGE_MIGRATED_FLAG);
    if (alreadyMigrated === '1') return;

    const userKeys = getThemeStorageKeys(userId);
    const userEntries = await AsyncStorage.multiGet([
      userKeys.mode,
      userKeys.accent,
      userKeys.preset,
    ]);
    const hasUserTheme = userEntries.some(([, v]) => !!v);
    if (hasUserTheme) {
      await AsyncStorage.setItem(THEME_STORAGE_MIGRATED_FLAG, '1');
      return;
    }

    const legacyEntries = await AsyncStorage.multiGet([
      THEME_STORAGE_LEGACY.mode,
      THEME_STORAGE_LEGACY.accent,
      THEME_STORAGE_LEGACY.preset,
    ]);
    const legacyMode = legacyEntries[0]?.[1] ?? null;
    const legacyAccent = legacyEntries[1]?.[1] ?? null;
    const legacyPreset = legacyEntries[2]?.[1] ?? null;
    const hasLegacy = !!(legacyMode || legacyAccent || legacyPreset);

    if (hasLegacy) {
      const toSet: [string, string][] = [];
      if (legacyMode) toSet.push([userKeys.mode, legacyMode]);
      if (legacyAccent) toSet.push([userKeys.accent, legacyAccent]);
      if (legacyPreset) toSet.push([userKeys.preset, legacyPreset]);
      if (toSet.length) await AsyncStorage.multiSet(toSet);

      // Remove legacy keys to avoid leaking theme across accounts.
      await AsyncStorage.multiRemove([
        THEME_STORAGE_LEGACY.mode,
        THEME_STORAGE_LEGACY.accent,
        THEME_STORAGE_LEGACY.preset,
      ]);
    }

    await AsyncStorage.setItem(THEME_STORAGE_MIGRATED_FLAG, '1');
  } catch {
    // best-effort; ignore
  }
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'dark',
  accent: DEFAULT_ACCENT,
  preset: 'default',
  colors: THEMES.dark.colors,
  nav: THEMES.dark.nav,
  setMode: () => {},
  setAccent: () => {},
  setPreset: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [accent, setAccentState] = useState(DEFAULT_ACCENT);
  const [preset, setPresetState] = useState<ThemePreset>('default');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mounted, setMounted] = useState(false);
  const isPro = useIsPro();

  const auth = useAuth();
  const userId = auth.session?.user?.id ?? null;
  const loadSeqRef = useRef(0);

  useEffect(() => {
    const loadSeq = ++loadSeqRef.current;
    let isMounted = true;

    (async () => {
      try {
        if (userId) await migrateLegacyThemeToUserIfNeeded(userId);

        const keys = getThemeStorageKeys(userId);
        const entries = await AsyncStorage.multiGet([keys.mode, keys.accent, keys.preset]);
        if (!isMounted || loadSeq !== loadSeqRef.current) return;

        const m = entries[0]?.[1] ?? null;
        const a = entries[1]?.[1] ?? null;
        const p = entries[2]?.[1] ?? null;

        if (m === 'light' || m === 'dark' || m === 'purple') setMode(m as ThemeMode);
        if (p === 'default' || p === 'purple') setPresetState(p as ThemePreset);
        if (a) {
          // Migration: old default was "neon_green". Ice Blue is now the default.
          const normalized = a === 'neon_green' ? 'ice_blue' : a;
          const found = ACCENTS.find((x) => x.id === normalized);
          if (found) setAccentState(found);
        }
      } catch (err) {
        console.error('Erro carregando tema', err);
      }
      if (isMounted && loadSeq === loadSeqRef.current) setMounted(true);
    })();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  // If a PRO-only theme is selected but PRO is inactive (e.g., signed out),
  // render a safe fallback theme WITHOUT overwriting the user's selection.
  // When PRO becomes active again, the selected theme can automatically resume.
  const proLocked = !isPro && (preset === 'purple' || mode === 'purple');
  const resolvedMode: ThemeMode = proLocked ? 'dark' : mode;
  const resolvedPreset: ThemePreset = proLocked ? 'default' : preset;

  const storageKeys = getThemeStorageKeys(userId);

  const setModeAndPersist = async (m: ThemeMode) => {
    setMode(m);
    try {
      await AsyncStorage.setItem(storageKeys.mode, m);
    } catch {}
  };

  const setAccent = async (a: (typeof ACCENTS)[number]) => {
    setAccentState(a);
    try {
      await AsyncStorage.setItem(storageKeys.accent, a.id);
    } catch {}
  };

  const setPreset = async (p: ThemePreset) => {
    setPresetState(p);
    // When changing preset, also change mode
    if (p === 'purple') {
      setMode('purple');
      await AsyncStorage.setItem(storageKeys.mode, 'purple');
    } else {
      setMode('dark');
      await AsyncStorage.setItem(storageKeys.mode, 'dark');
    }
    try {
      await AsyncStorage.setItem(storageKeys.preset, p);
    } catch {}
  };

  const colors = THEMES[resolvedMode].colors;
  const nav = THEMES[resolvedMode].nav;

  // Quando Purple Edition ativo, override accent para usar as cores do tema purple
  // Isso garante que todas as páginas que usam theme.accent.color mostrem roxo
  const effectiveAccent =
    resolvedPreset === 'purple' ? { ...accent, color: colors.primary, name: 'Purple' } : accent;

  return (
    <ThemeContext.Provider
      value={{
        mode: resolvedMode,
        accent: effectiveAccent,
        preset: resolvedPreset,
        colors,
        nav,
        setMode: setModeAndPersist,
        setAccent,
        setPreset,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeProvider;
