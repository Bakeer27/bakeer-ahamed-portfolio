import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { NAV_ITEMS, SITE_CONFIG } from '@/data/site';
import { scrollToSection } from '@/hooks/useLenis';
import type { ThemeMode } from '@/hooks/useTheme';

interface NavigationDrawerProps {
  open: boolean;
  activeSection: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onClose: () => void;
}

export function NavigationDrawer({
  open,
  activeSection,
  theme,
  onToggleTheme,
  onClose,
}: NavigationDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleNavigate = (sectionId: string) => {
    onClose();
    window.setTimeout(() => scrollToSection(sectionId), 160);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#140703]/97 px-6 py-8 text-white backdrop-blur-md md:px-14 md:py-10"
          role="dialog"
          aria-modal="true"
          aria-label="Site Navigation"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNavigate('hero')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--t-accent-solid)] font-display text-lg tracking-wider text-[var(--t-on-accent)]">
                {SITE_CONFIG.initials}
              </span>
              <span className="font-mono text-xs tracking-[0.22em] text-white/75 uppercase">
                {SITE_CONFIG.fullName}
              </span>
            </button>

            <div className="flex items-center gap-2.5">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="dark" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-[var(--t-accent-hover)] hover:bg-[var(--t-accent-solid)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <nav aria-label="Full screen navigation" className="my-auto py-8">
            <ul className="space-y-3 md:space-y-4">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.sectionId;
                return (
                  <motion.li
                    key={item.sectionId}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * idx + 0.08, duration: 0.45 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavigate(item.sectionId)}
                      className="group flex w-full items-baseline justify-between border-b border-white/10 py-3 text-left transition-colors hover:border-[var(--t-accent-hover)]"
                    >
                      <div className="flex items-baseline gap-4 md:gap-8">
                        <span className="font-mono text-xs text-[var(--t-accent-hover)]">
                          0{idx + 1}
                        </span>
                        <span
                          className={`font-display text-5xl tracking-wide transition-transform duration-300 group-hover:translate-x-2 md:text-7xl ${
                            isActive ? 'text-[var(--t-accent-glow)]' : 'text-white'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <ArrowUpRight className="h-6 w-6 text-white/40 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[var(--t-accent-glow)]" />
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--t-accent-hover)]" />
              <span className="font-mono text-[11px] tracking-[0.2em] text-white/75 uppercase">
                {SITE_CONFIG.availability}
              </span>
            </div>

            <a
              href={SITE_CONFIG.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.16em] text-white/80 uppercase transition-colors hover:text-[var(--t-accent-glow)]"
            >
              LinkedIn Profile <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
