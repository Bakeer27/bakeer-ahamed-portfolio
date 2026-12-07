import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '@/hooks/useTheme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  variant?: 'surface' | 'ember' | 'dark';
}

export function ThemeToggle({
  theme,
  onToggle,
  variant = 'surface',
}: ThemeToggleProps) {
  const isDark = theme === 'dark';

  const variantClasses =
    variant === 'ember'
      ? 'border border-white/25 bg-white/15 text-[var(--t-on-accent)] hover:bg-white hover:text-[#141414]'
      : variant === 'dark'
      ? 'border border-white/20 bg-white/10 text-white hover:border-[var(--t-accent-hover)] hover:bg-[var(--t-accent-solid)]'
      : 'border border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)] dark:hover:bg-[var(--t-accent-solid)] dark:hover:text-[var(--t-on-accent)] dark:hover:border-[var(--t-accent-solid)]';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 active:scale-95 ${variantClasses}`}
    >
      {isDark ? <Sun className="h-4 w-4 text-[#ffbe76]" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
