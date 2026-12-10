import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { setLenisPaused } from '@/hooks/useLenis';
import type { ProjectItem } from '@/types/portfolio';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
    setLenisPaused(true);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      setLenisPaused(false);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden overscroll-none bg-[#140a05]/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} details`}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text)] shadow-2xl"
          >
            <div className="hero-ember-gradient flex shrink-0 items-center justify-between px-6 py-4 text-[var(--t-on-accent)]">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-[var(--t-accent-bright)]">
                  PROJECT {project.index}
                </span>
                <span className="opacity-40">/</span>
                <span className="font-mono text-xs opacity-90 uppercase">
                  {project.badge}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#141414] transition-colors hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 sm:p-8"
            >
              {project.thumbnailSrc && (
                <div className="mb-6 overflow-hidden rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)]">
                  <img
                    src={project.thumbnailSrc}
                    alt={project.thumbnailAlt || project.title}
                    className="max-h-72 w-full object-contain object-center"
                  />
                </div>
              )}

              <h3 className="font-display text-4xl tracking-wide text-[var(--t-text)] sm:text-5xl">
                {project.title.toUpperCase()}
              </h3>
              <p className="mt-1 font-serif-editorial text-2xl italic text-[var(--t-accent)]">
                {project.category}
              </p>

              <p className="mt-4 text-base leading-relaxed text-[var(--t-text-secondary)]">
                {project.description}
              </p>

              <div className="mt-6 rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-5">
                <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-[var(--t-text-muted)] uppercase">
                  Key Highlights
                </p>
                <ul className="mt-3 space-y-2">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[var(--t-text)]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-accent)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] px-3 py-1 font-mono text-[11px] text-[var(--t-text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--t-border)] pt-5">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--t-accent-solid)] px-6 py-3 font-mono text-xs font-medium tracking-[0.16em] text-[var(--t-on-accent)] uppercase transition-colors hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)]"
                  >
                    <span>Open {project.liveLabel || 'Live Project'}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] px-4 py-2 font-mono text-[11px] text-[var(--t-text-secondary)]">
                    {project.urlNote || project.badge}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
