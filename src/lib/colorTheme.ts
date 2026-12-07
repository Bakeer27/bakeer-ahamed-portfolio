import type { ThemeMode } from '@/hooks/useTheme';

export type TextOnFillMode = 'auto' | 'light' | 'dark';
export type NavLayoutMode = 'top' | 'dock' | 'sidebar';

export interface CustomThemeConfig {
  presetId: string;
  navLayout: NavLayoutMode;
  textOnFill: TextOnFillMode;
  accent: string;
  dark: string;
  lightBackground: string;
  lightSurface: string;
  lightText: string;
  darkBackground: string;
  darkSurface: string;
  darkText: string;
}

export interface ColorPreset {
  id: string;
  name: string;
  subtitle: string;
  swatches: [string, string, string, string];
  accent: string;
  dark: string;
  lightBackground: string;
  lightSurface: string;
  lightText: string;
  darkBackground: string;
  darkSurface: string;
  darkText: string;
}

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = {
  presetId: 'ink-tangerine',
  navLayout: 'top',
  textOnFill: 'auto',
  accent: '#D9480F',
  dark: '#141414',
  lightBackground: '#FAF8F5',
  lightSurface: '#FFFFFF',
  lightText: '#141414',
  darkBackground: '#0C0807',
  darkSurface: '#140E0B',
  darkText: '#F7F3EE',
};

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'ink-tangerine',
    name: 'Ink & tangerine',
    subtitle: 'Editorial, confident · Signature Ember',
    swatches: ['#FAF8F5', '#141414', '#D9480F', '#FFBE76'],
    accent: '#D9480F',
    dark: '#141414',
    lightBackground: '#FAF8F5',
    lightSurface: '#FFFFFF',
    lightText: '#141414',
    darkBackground: '#0C0807',
    darkSurface: '#140E0B',
    darkText: '#F7F3EE',
  },
  {
    id: 'graphite-signal',
    name: 'Graphite & signal',
    subtitle: 'Precise, tool-like · Emerald & Slate',
    swatches: ['#F6F7F8', '#14171A', '#16A34A', '#EA580C'],
    accent: '#16A34A',
    dark: '#14171A',
    lightBackground: '#F6F7F8',
    lightSurface: '#FFFFFF',
    lightText: '#14171A',
    darkBackground: '#0B0D0F',
    darkSurface: '#13171B',
    darkText: '#F3F5F7',
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight cobalt',
    subtitle: 'Sharp, fintech-precise · Cobalt & Navy',
    swatches: ['#F5F7FC', '#0F172A', '#2563EB', '#38BDF8'],
    accent: '#2563EB',
    dark: '#0F172A',
    lightBackground: '#F5F7FC',
    lightSurface: '#FFFFFF',
    lightText: '#0F172A',
    darkBackground: '#070B14',
    darkSurface: '#0F1629',
    darkText: '#F1F5F9',
  },
  {
    id: 'nordic-forest',
    name: 'Nordic forest',
    subtitle: 'Calm, trustworthy · Pine & Copper',
    swatches: ['#F4F6F4', '#132A1E', '#1F513B', '#B4693E'],
    accent: '#1F513B',
    dark: '#132A1E',
    lightBackground: '#F4F6F4',
    lightSurface: '#FFFFFF',
    lightText: '#132A1E',
    darkBackground: '#070F0B',
    darkSurface: '#0E1C15',
    darkText: '#ECF4EF',
  },
  {
    id: 'terracotta-studio',
    name: 'Terracotta studio',
    subtitle: 'Warm, human · Terracotta & Espresso',
    swatches: ['#F7F3EE', '#1E1714', '#B85D3B', '#D4A341'],
    accent: '#B85D3B',
    dark: '#1E1714',
    lightBackground: '#F7F3EE',
    lightSurface: '#FFFFFF',
    lightText: '#1E1714',
    darkBackground: '#0E0A08',
    darkSurface: '#19120F',
    darkText: '#F7F1EB',
  },
];

export function normalizeHex(input: string, fallback = '#D9480F'): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return fallback.toUpperCase();
}

export function isValidHex(input: string): boolean {
  const cleaned = input.trim().replace(/^#/, '');
  return /^[0-9a-fA-F]{3}$/.test(cleaned) || /^[0-9a-fA-F]{6}$/.test(cleaned);
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex);
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hn < 60) {
    r = c;
    g = x;
  } else if (hn < 120) {
    r = x;
    g = c;
  } else if (hn < 180) {
    g = c;
    b = x;
  } else if (hn < 240) {
    g = x;
    b = c;
  } else if (hn < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    a.r + (b.r - a.r) * w,
    a.g + (b.g - a.g) * w,
    a.b + (b.b - a.b) * w
  );
}

export function rgbaString(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function resolveTextOnColor(bgHex: string, mode: TextOnFillMode): string {
  if (mode === 'light') return '#FFFFFF';
  if (mode === 'dark') return '#141414';
  return getContrastRatio(bgHex, '#FFFFFF') >= getContrastRatio(bgHex, '#141414')
    ? '#FFFFFF'
    : '#141414';
}

export function computeThemeCssVariables(
  config: CustomThemeConfig,
  mode: ThemeMode
): Record<string, string> {
  const isDark = mode === 'dark';
  const accent = normalizeHex(config.accent, DEFAULT_CUSTOM_THEME.accent);
  const darkFill = normalizeHex(config.dark, DEFAULT_CUSTOM_THEME.dark);

  const bg = normalizeHex(
    isDark ? config.darkBackground : config.lightBackground,
    isDark ? DEFAULT_CUSTOM_THEME.darkBackground : DEFAULT_CUSTOM_THEME.lightBackground
  );
  const surface = normalizeHex(
    isDark ? config.darkSurface : config.lightSurface,
    isDark ? DEFAULT_CUSTOM_THEME.darkSurface : DEFAULT_CUSTOM_THEME.lightSurface
  );
  const text = normalizeHex(
    isDark ? config.darkText : config.lightText,
    isDark ? DEFAULT_CUSTOM_THEME.darkText : DEFAULT_CUSTOM_THEME.lightText
  );

  const hsl = hexToHsl(accent);
  const gradDeep = hslToHex(hsl.h - 7, Math.min(95, hsl.s + 4), Math.max(14, hsl.l - 25));
  const gradMid = hslToHex(hsl.h - 3, hsl.s, Math.max(22, hsl.l - 12));
  const gradBright = hslToHex(hsl.h + 6, Math.min(98, hsl.s + 6), Math.min(62, hsl.l + 6));
  const accentHover = hslToHex(hsl.h + 4, Math.min(98, hsl.s + 5), Math.min(60, hsl.l + 5));
  const accentGlow = hslToHex(hsl.h + 8, Math.min(100, hsl.s + 8), Math.min(72, hsl.l + 15));
  const accentSoft = hslToHex(hsl.h + 14, Math.min(100, hsl.s + 10), Math.min(78, hsl.l + 24));

  const activeAccent =
    isDark && hsl.l < 52
      ? hslToHex(hsl.h + 6, Math.min(98, hsl.s + 6), Math.min(64, hsl.l + 16))
      : accent;

  const bgSoft = isDark ? mixHex(surface, '#FFFFFF', 0.055) : mixHex(bg, text, 0.035);
  const bgSubtle = isDark ? mixHex(surface, '#FFFFFF', 0.09) : mixHex(bg, text, 0.06);
  const textSecondary = isDark ? rgbaString(text, 0.78) : mixHex(text, bg, 0.2);
  const textMuted = isDark ? rgbaString(text, 0.56) : mixHex(text, bg, 0.44);
  const borderColor = isDark ? rgbaString(text, 0.11) : rgbaString(text, 0.1);
  const borderStrong = isDark ? rgbaString(text, 0.18) : rgbaString(text, 0.16);

  const onAccent = resolveTextOnColor(accent, config.textOnFill);
  // Dark buttons always auto-resolve high contrast against darkFill
  const onDark = resolveTextOnColor(darkFill, 'auto');

  return {
    '--t-bg': bg,
    '--t-bg-soft': bgSoft,
    '--t-bg-subtle': bgSubtle,
    '--t-surface': surface,
    '--t-text': text,
    '--t-text-secondary': textSecondary,
    '--t-text-muted': textMuted,
    '--t-border': borderColor,
    '--t-border-strong': borderStrong,
    '--t-dark': darkFill,
    '--t-on-dark': onDark,
    '--t-accent': activeAccent,
    '--t-accent-solid': accent,
    '--t-accent-hover': accentHover,
    '--t-accent-glow': accentGlow,
    '--t-accent-bright': accentSoft,
    '--t-on-accent': onAccent,
    '--t-on-accent-muted': rgbaString(onAccent, 0.8),
    '--t-on-accent-soft': rgbaString(onAccent, 0.16),
    '--t-on-accent-border': rgbaString(onAccent, 0.25),
    '--t-grad-deep': gradDeep,
    '--t-grad-mid': gradMid,
    '--t-grad-main': accent,
    '--t-grad-bright': gradBright,
    '--t-grad-glow-rgba': rgbaString(accentGlow, 0.42),
    '--t-grad-orb-rgba': rgbaString(accentHover, 0.55),
    '--t-grad-shadow-rgba': rgbaString(gradDeep, 0.85),
    '--t-orb-ring': rgbaString(gradDeep, 0.3),
    '--t-scroll-track': bgSoft,
    '--t-scroll-thumb': isDark ? mixHex(surface, text, 0.2) : mixHex(bg, text, 0.25),
  };
}
