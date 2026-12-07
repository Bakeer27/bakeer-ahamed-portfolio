import { useCallback, useLayoutEffect, useState } from 'react';
import type { ThemeMode } from '@/hooks/useTheme';
import {
  computeThemeCssVariables,
  DEFAULT_CUSTOM_THEME,
  type ColorPreset,
  type CustomThemeConfig,
} from '@/lib/colorTheme';

const STORAGE_KEY = 'ba-custom-theme-v2';
const VARS_CACHE_KEY = 'ba-custom-theme-vars-v2';

function loadStoredTheme(): CustomThemeConfig {
  if (typeof window === 'undefined') return DEFAULT_CUSTOM_THEME;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOM_THEME;
    const parsed = JSON.parse(raw) as Partial<CustomThemeConfig>;
    return { ...DEFAULT_CUSTOM_THEME, ...parsed };
  } catch {
    return DEFAULT_CUSTOM_THEME;
  }
}

export function useThemeCustomizer(themeMode: ThemeMode) {
  const [config, setConfig] = useState<CustomThemeConfig>(loadStoredTheme);

  useLayoutEffect(() => {
    const lightVars = computeThemeCssVariables(config, 'light');
    const darkVars = computeThemeCssVariables(config, 'dark');
    const activeVars = themeMode === 'dark' ? darkVars : lightVars;

    const root = document.documentElement;
    for (const [key, value] of Object.entries(activeVars)) {
      root.style.setProperty(key, value);
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', config.accent);
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      localStorage.setItem(
        VARS_CACHE_KEY,
        JSON.stringify({ accent: config.accent, light: lightVars, dark: darkVars })
      );
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [config, themeMode]);

  const updateField = useCallback(
    <K extends keyof CustomThemeConfig>(key: K, value: CustomThemeConfig[K]) => {
      setConfig((prev) => ({
        ...prev,
        presetId: key === 'navLayout' ? prev.presetId : 'custom',
        [key]: value,
      }));
    },
    []
  );

  const applyPreset = useCallback((preset: ColorPreset) => {
    setConfig((prev) => ({
      ...prev,
      presetId: preset.id,
      accent: preset.accent,
      dark: preset.dark,
      lightBackground: preset.lightBackground,
      lightSurface: preset.lightSurface,
      lightText: preset.lightText,
      darkBackground: preset.darkBackground,
      darkSurface: preset.darkSurface,
      darkText: preset.darkText,
    }));
  }, []);

  const resetTheme = useCallback(() => {
    setConfig(DEFAULT_CUSTOM_THEME);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(VARS_CACHE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    config,
    updateField,
    applyPreset,
    resetTheme,
  };
}
