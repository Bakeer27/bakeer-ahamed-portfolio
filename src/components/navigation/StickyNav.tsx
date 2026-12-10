import { ArrowUpRight, Menu } from 'lucide-react';
import { SwarmTriggerIcon } from '@/components/swarm/SwarmIcons';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { NAV_ITEMS, SITE_CONFIG } from '@/data/site';
import { scrollToSection } from '@/hooks/useLenis';
import type { ThemeMode } from '@/hooks/useTheme';
import type { NavLayoutMode } from '@/lib/colorTheme';

interface StickyNavProps {
  visible: boolean;
  layout: NavLayoutMode;
  activeSection: string;
  theme: ThemeMode;
  swarmActive: boolean;
  onToggleSwarm: () => void;
  onToggleTheme: () => void;
  onOpenDrawer: () => void;
}

function StickySwarmButton({
  active,
  onClick,
  compact = false,
}: {
  active: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-swarm-ignore="true"
      title="Swarm Rebuild (Alt+Shift+S)"
      aria-label={active ? 'Exit Swarm Rebuild' : 'Start Swarm Rebuild'}
      aria-pressed={active}
      className={`inline-flex items-center justify-center rounded-full border transition-all active:scale-95 ${
        compact ? 'h-9 w-9' : 'h-10 w-10'
      } ${
        active
          ? 'border-[var(--t-accent)] bg-[var(--t-accent-solid)] text-[var(--t-on-accent)]'
          : 'border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]'
      }`}
    >
      <SwarmTriggerIcon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
    </button>
  );
}

export function StickyNav({
  visible,
  layout,
  activeSection,
  theme,
  swarmActive,
  onToggleSwarm,
  onToggleTheme,
  onOpenDrawer,
}: StickyNavProps) {
  if (layout === 'dock') {
    return (
      <header
        className={`fixed bottom-5 left-1/2 z-40 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 transition-all duration-500 ${
          visible
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-6 opacity-0'
        }`}
      >
        <div className="flex items-center gap-2 rounded-full border border-[var(--t-border-strong)] bg-[var(--t-surface)]/95 p-1.5 pl-4 shadow-[0_18px_44px_-12px_rgba(20,10,5,0.28)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="mr-1 font-display text-lg tracking-wide text-[var(--t-text)] transition-colors hover:text-[var(--t-accent)]"
            aria-label="Scroll to top"
          >
            {SITE_CONFIG.brandMark}
          </button>

          <span className="hidden h-4 w-px bg-[var(--t-border)] sm:block" />

          <nav aria-label="Bottom dock navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <a
                  key={item.sectionId}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.sectionId);
                  }}
                  style={
                    isActive
                      ? { backgroundColor: 'var(--t-accent-solid)', color: 'var(--t-on-accent)' }
                      : undefined
                  }
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.16em] transition-colors ${
                    isActive
                      ? 'shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:bg-[var(--t-bg-soft)] hover:text-[var(--t-text)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <StickySwarmButton active={swarmActive} onClick={onToggleSwarm} compact />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="surface" />
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              style={{ backgroundColor: 'var(--t-dark)', color: 'var(--t-on-dark)' }}
              className="hidden items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase transition-opacity hover:opacity-90 sm:inline-flex"
            >
              <span>Hire</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
    );
  }

  if (layout === 'sidebar') {
    return (
      <>
        {/* Desktop Floating Left Sidebar Rail */}
        <aside
          className={`fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 transition-all duration-500 lg:block ${
            visible
              ? 'pointer-events-auto translate-x-0 opacity-100'
              : 'pointer-events-none -translate-x-6 opacity-0'
          }`}
        >
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-[var(--t-border-strong)] bg-[var(--t-surface)]/95 p-2.5 shadow-[0_18px_44px_-12px_rgba(20,10,5,0.22)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--t-accent-solid)] font-display text-base tracking-wide text-[var(--t-on-accent)] transition-transform hover:scale-105"
              aria-label="Scroll to top"
            >
              {SITE_CONFIG.brandMark}
            </button>

            <span className="h-px w-6 bg-[var(--t-border)]" />

            <nav aria-label="Sidebar navigation" className="flex flex-col items-center gap-1.5">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.sectionId;
                return (
                  <a
                    key={item.sectionId}
                    href={item.href}
                    title={item.label}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.sectionId);
                    }}
                    style={
                      isActive
                        ? { backgroundColor: 'var(--t-dark)', color: 'var(--t-on-dark)' }
                        : undefined
                    }
                    className={`group flex w-16 flex-col items-center rounded-2xl py-2 font-mono text-[9px] font-medium tracking-[0.14em] transition-colors ${
                      isActive
                        ? 'shadow-xs'
                        : 'text-[var(--t-text-secondary)] hover:bg-[var(--t-bg-soft)] hover:text-[var(--t-text)]'
                    }`}
                  >
                    <span className="text-[8px] opacity-60">0{idx + 1}</span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <span className="h-px w-6 bg-[var(--t-border)]" />

            <StickySwarmButton active={swarmActive} onClick={onToggleSwarm} />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="surface" />
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </aside>

        {/* Mobile/Tablet fallback top bar */}
        <header
          className={`fixed top-4 left-1/2 z-40 w-[calc(100%-1.5rem)] -translate-x-1/2 transition-all duration-500 lg:hidden ${
            visible
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-4 opacity-0'
          }`}
        >
          <div className="flex items-center justify-between rounded-full border border-[var(--t-border)] bg-[var(--t-bg)]/95 px-4 py-2.5 shadow-[0_12px_36px_-12px_rgba(20,10,5,0.18)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="font-display text-xl tracking-wide text-[var(--t-text)]"
              aria-label="Scroll to top"
            >
              {SITE_CONFIG.brandMark}
            </button>
            <div className="flex items-center gap-2">
              <StickySwarmButton active={swarmActive} onClick={onToggleSwarm} />
              <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="surface" />
              <button
                type="button"
                onClick={onOpenDrawer}
                aria-label="Open menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text)]"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      </>
    );
  }

  return (
    <header
      className={`fixed top-4 left-1/2 z-40 w-[calc(100%-1.5rem)] -translate-x-1/2 transition-all duration-500 sm:w-[calc(100%-2.5rem)] ${
        visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-4 opacity-0'
      }`}
    >
      <div className="flex items-center justify-between rounded-full border border-[var(--t-border)] bg-[var(--t-bg)]/95 px-4 py-2.5 shadow-[0_12px_36px_-12px_rgba(20,10,5,0.18)] backdrop-blur-md transition-colors sm:px-6">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="flex items-center gap-2 font-display text-xl tracking-wide text-[var(--t-text)] transition-colors hover:text-[var(--t-accent)]"
          aria-label="Scroll to top"
        >
          <span>{SITE_CONFIG.brandMark}</span>
          <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[var(--t-text-muted)] uppercase sm:inline">
            {SITE_CONFIG.fullName.toUpperCase()}
          </span>
        </button>

        <nav aria-label="Primary floating navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.sectionId;
            return (
              <a
                key={item.sectionId}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.sectionId);
                }}
                className={`relative font-mono text-[11px] font-medium tracking-[0.18em] transition-colors ${
                  isActive
                    ? 'text-[var(--t-accent)]'
                    : 'text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-0 h-[1.5px] w-full bg-[var(--t-accent)]" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <StickySwarmButton active={swarmActive} onClick={onToggleSwarm} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="surface" />
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            style={{ backgroundColor: 'var(--t-dark)', color: 'var(--t-on-dark)' }}
            className="hidden rounded-full px-4 py-2 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-opacity hover:opacity-85 sm:inline-flex"
          >
            Hire / Connect
          </button>
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text)] transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
