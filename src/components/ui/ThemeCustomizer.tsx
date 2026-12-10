import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode, ThemePreference } from '@/hooks/useTheme';
import {
  COLOR_PRESETS,
  isValidHex,
  normalizeHex,
  resolveTextOnColor,
  type ColorPreset,
  type CustomThemeConfig,
  type NavLayoutMode,
} from '@/lib/colorTheme';

interface ThemeCustomizerProps {
  themeMode: ThemeMode;
  themePreference: ThemePreference;
  onSetThemePreference: (pref: ThemePreference) => void;
  config: CustomThemeConfig;
  onUpdateField: <K extends keyof CustomThemeConfig>(
    key: K,
    value: CustomThemeConfig[K]
  ) => void;
  onApplyPreset: (preset: ColorPreset) => void;
  onReset: () => void;
}

function MiniColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(value.replace('#', ''));

  useEffect(() => {
    setDraft(value.replace('#', ''));
  }, [value]);

  const handleTextChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9a-fA-F]/g, '').slice(0, 6).toUpperCase();
    setDraft(cleaned);
    if (cleaned.length === 6 && isValidHex(cleaned)) {
      onChange(normalizeHex(cleaned));
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900">
      <span className="text-[11px] font-medium text-stone-700 dark:text-zinc-300">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        <label
          className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-md border border-black/15"
          style={{ backgroundColor: value }}
          title={`Pick ${label}`}
        >
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`${label} color`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={() => setDraft(value.replace('#', ''))}
          aria-label={`${label} hex`}
          className="w-14 bg-transparent font-mono text-[10px] font-medium text-stone-800 uppercase outline-none dark:text-zinc-200"
        />
      </div>
    </div>
  );
}

function LayoutThumbnail({
  mode,
  active,
  accent,
}: {
  mode: NavLayoutMode;
  active: boolean;
  accent: string;
}) {
  const barColor = active ? accent : '#CFC9C2';
  const mutedBar = active ? `${accent}45` : '#E5E0DA';

  if (mode === 'dock') {
    return (
      <div className="relative h-10 w-full rounded-lg border border-stone-200/90 bg-stone-50 p-1.5 dark:border-zinc-700 dark:bg-zinc-800/70">
        <div className="h-1.5 w-8 rounded-full bg-stone-200 dark:bg-zinc-600" />
        <div
          style={{ backgroundColor: barColor }}
          className="absolute bottom-1.5 left-1/2 h-2 w-10 -translate-x-1/2 rounded-full opacity-90"
        />
      </div>
    );
  }

  if (mode === 'sidebar') {
    return (
      <div className="flex h-10 w-full gap-1.5 rounded-lg border border-stone-200/90 bg-stone-50 p-1.5 dark:border-zinc-700 dark:bg-zinc-800/70">
        <div
          style={{ backgroundColor: mutedBar }}
          className="h-full w-3 rounded-md"
        />
        <div className="flex-1 space-y-1 pt-0.5">
          <div className="h-1.5 w-8 rounded-full bg-stone-200 dark:bg-zinc-600" />
          <div className="h-1 w-6 rounded-full bg-stone-200/70 dark:bg-zinc-700" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-10 w-full space-y-1.5 rounded-lg border border-stone-200/90 bg-stone-50 p-1.5 dark:border-zinc-700 dark:bg-zinc-800/70">
      <div className="flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 shadow-2xs dark:bg-zinc-900">
        <span style={{ backgroundColor: barColor }} className="h-1.5 w-3 rounded-full" />
        <span className="h-1 w-3 rounded-full bg-stone-200 dark:bg-zinc-700" />
        <span className="h-1 w-3 rounded-full bg-stone-200 dark:bg-zinc-700" />
      </div>
      <div className="h-1.5 w-10 rounded-full bg-stone-200/80 dark:bg-zinc-700" />
    </div>
  );
}

export function ThemeCustomizer({
  themeMode,
  themePreference,
  onSetThemePreference,
  config,
  onUpdateField,
  onApplyPreset,
  onReset,
}: ThemeCustomizerProps) {
  const [open, setOpen] = useState(false);
  const [showCustomColors, setShowCustomColors] = useState(false);

  const isDark = themeMode === 'dark';
  const activeBgKey = isDark ? 'darkBackground' : 'lightBackground';
  const activeTextKey = isDark ? 'darkText' : 'lightText';
  const activeSurfaceKey = isDark ? 'darkSurface' : 'lightSurface';

  const onAccentColor = resolveTextOnColor(config.accent, 'auto');
  const activePresetIndex = Math.max(
    1,
    COLOR_PRESETS.findIndex((p) => p.id === config.presetId) + 1
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      {/* Mobile Compact "Try me" Pill */}
      <div className="fixed right-3.5 bottom-3.5 z-50 sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close theme switcher' : 'Open theme switcher'}
          style={{
            backgroundColor: config.accent,
            color: onAccentColor,
          }}
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold shadow-[0_12px_28px_-6px_rgba(20,10,5,0.4)] transition-transform active:scale-95"
        >
          <Palette className="h-3.5 w-3.5" />
          <span>Try me</span>
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/25 font-mono text-[10px]">
            {config.presetId === 'custom' ? '•' : activePresetIndex}
          </span>
        </button>
      </div>

      {/* Desktop/Tablet Right-Edge "Try me" Vertical Dock Tab */}
      <div className="fixed top-1/2 right-0 z-50 hidden -translate-y-1/2 items-center sm:flex">
        <div
          style={{
            backgroundColor: config.accent,
            color: onAccentColor,
          }}
          className="flex flex-col items-center gap-2.5 rounded-l-2xl px-1.5 py-3 shadow-[-8px_12px_32px_-8px_rgba(20,10,5,0.35)] transition-colors duration-300"
        >
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? 'Close theme switcher' : 'Open theme switcher'}
            className="flex flex-col items-center gap-2 rounded-xl px-1 py-0.5 transition-opacity hover:opacity-85"
          >
            <Palette className="h-4 w-4" />
            <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-semibold tracking-wide">
              Try me
            </span>
          </button>

          {/* Quick-Switch Vertical Palette Dots */}
          <div className="flex flex-col items-center gap-1.5 rounded-full bg-black/25 px-1 py-1.5 backdrop-blur-xs">
            {COLOR_PRESETS.map((preset) => {
              const selected = config.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  title={preset.name}
                  aria-label={`Apply ${preset.name} palette`}
                  className={`relative flex h-4 w-4 items-center justify-center rounded-full transition-transform ${
                    selected ? 'scale-110 ring-1 ring-white ring-offset-1 ring-offset-black/40' : 'hover:scale-110'
                  }`}
                >
                  <span
                    style={{ backgroundColor: preset.accent }}
                    className="h-3 w-3 rounded-full border border-white/40"
                  />
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[10px] font-semibold opacity-90">
            {config.presetId === 'custom' ? '•' : activePresetIndex}
          </span>
        </div>
      </div>

      {/* Floating "Customize View" Panel */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ opacity: 0, x: 28, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              role="dialog"
              aria-modal="true"
              aria-label="Customize View — Palette, theme and layout"
              className="fixed inset-x-3 top-1/2 z-50 mx-auto flex max-h-[86vh] w-auto max-w-[360px] -translate-y-1/2 flex-col overflow-hidden rounded-[24px] border border-stone-200/90 bg-[#FAF8F5] text-stone-900 shadow-[0_28px_80px_-16px_rgba(20,10,5,0.32)] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 sm:inset-x-auto sm:right-14 sm:max-h-[calc(100vh-2rem)] sm:w-[356px]"
            >
              {/* Header */}
              <div className="flex items-start justify-between px-5 pt-4 pb-3">
                <div>
                  <h2 className="text-[15px] font-semibold tracking-tight">Customize View</h2>
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Palette, theme and layout
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close theme customizer"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-stone-200/70 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 space-y-3.5 overflow-y-auto px-4 pb-4">
                {/* Preset Palette Cards */}
                <div className="space-y-2">
                  {COLOR_PRESETS.map((preset) => {
                    const selected = config.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyPreset(preset)}
                        style={
                          selected
                            ? {
                                borderColor: preset.accent,
                                backgroundColor: isDark
                                  ? `${preset.accent}18`
                                  : `${preset.accent}12`,
                              }
                            : undefined
                        }
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all ${
                          selected
                            ? 'border-2 shadow-2xs'
                            : 'border-stone-200/80 bg-white/90 hover:border-stone-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {/* 4-Color Capsule Pill */}
                          <span className="flex h-8 w-14 shrink-0 overflow-hidden rounded-full border border-black/10 shadow-2xs">
                            {preset.swatches.map((hex, i) => (
                              <span
                                key={`${preset.id}-sw-${i}`}
                                style={{ backgroundColor: hex }}
                                className="h-full flex-1"
                              />
                            ))}
                          </span>

                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold">
                              {preset.name}
                            </p>
                            <p className="truncate text-[11px] text-stone-500 dark:text-zinc-400">
                              {preset.subtitle}
                            </p>
                          </div>
                        </div>

                        {selected && (
                          <Check
                            style={{ color: preset.accent }}
                            className="h-4 w-4 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Light / Dark / System Segmented Switcher */}
                <div className="grid grid-cols-3 gap-1 rounded-2xl border border-stone-200/80 bg-stone-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900">
                  {(
                    [
                      { key: 'light', label: 'Light', Icon: Sun },
                      { key: 'dark', label: 'Dark', Icon: Moon },
                      { key: 'system', label: 'System', Icon: Monitor },
                    ] as const
                  ).map(({ key, label, Icon }) => {
                    const active = themePreference === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onSetThemePreference(key)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'bg-white text-stone-900 shadow-2xs dark:bg-zinc-800 dark:text-white'
                            : 'text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Layout Selector */}
                <div>
                  <p className="mb-2 px-0.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-stone-500 uppercase dark:text-zinc-400">
                    Layout
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { key: 'dock', label: 'Dock' },
                        { key: 'sidebar', label: 'Sidebar' },
                        { key: 'top', label: 'Top nav' },
                      ] as const
                    ).map(({ key, label }) => {
                      const active = config.navLayout === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onUpdateField('navLayout', key)}
                          style={
                            active
                              ? {
                                  borderColor: config.accent,
                                  backgroundColor: isDark
                                    ? `${config.accent}15`
                                    : `${config.accent}0e`,
                                }
                              : undefined
                          }
                          className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2 text-center transition-all ${
                            active
                              ? 'border-2 shadow-2xs'
                              : 'border-stone-200/80 bg-white/90 hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-900'
                          }`}
                        >
                          <LayoutThumbnail mode={key} active={active} accent={config.accent} />
                          <span
                            style={active ? { color: config.accent } : undefined}
                            className={`text-[11px] font-medium ${
                              active ? '' : 'text-stone-600 dark:text-zinc-300'
                            }`}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Colors Toggle Card */}
                <div className="rounded-2xl border border-stone-200/80 bg-white/90 p-3 dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        style={{
                          backgroundColor: `${config.accent}18`,
                          color: config.accent,
                        }}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                      >
                        <SlidersHorizontal className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold">Custom colors</p>
                        <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                          Fine-tune accent, bg &amp; text
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={showCustomColors}
                      aria-label="Toggle custom color pickers"
                      onClick={() => setShowCustomColors((v) => !v)}
                      style={
                        showCustomColors ? { backgroundColor: config.accent } : undefined
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        showCustomColors ? '' : 'bg-stone-300 dark:bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                          showCustomColors ? 'translate-x-5.5' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {showCustomColors && (
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-200/70 pt-3 dark:border-zinc-800">
                      <MiniColorInput
                        label="Accent"
                        value={config.accent}
                        onChange={(hex) => onUpdateField('accent', hex)}
                      />
                      <MiniColorInput
                        label="Background"
                        value={config[activeBgKey]}
                        onChange={(hex) => onUpdateField(activeBgKey, hex)}
                      />
                      <MiniColorInput
                        label="Surface"
                        value={config[activeSurfaceKey]}
                        onChange={(hex) => onUpdateField(activeSurfaceKey, hex)}
                      />
                      <MiniColorInput
                        label="Text"
                        value={config[activeTextKey]}
                        onChange={(hex) => onUpdateField(activeTextKey, hex)}
                      />
                      <MiniColorInput
                        label="Dark fill"
                        value={config.dark}
                        onChange={(hex) => onUpdateField('dark', hex)}
                      />
                      <button
                        type="button"
                        onClick={onReset}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200/80 bg-stone-50 px-2.5 py-2 text-[11px] font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset</span>
                      </button>
                    </div>
                  )}
                </div>

                <p className="px-1 text-[11px] leading-relaxed text-stone-400 dark:text-zinc-500">
                  Live theme switcher — preferences are saved automatically in your browser.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
