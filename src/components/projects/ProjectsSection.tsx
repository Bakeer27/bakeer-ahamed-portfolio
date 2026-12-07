import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bus,
  Code2,
  Compass,
  Globe,
  Layers,
  Plane,
  ShieldCheck,
  ShoppingBag,
  Terminal,
} from 'lucide-react';
import { GrainOverlay } from '@/components/animations/GrainOverlay';
import { RevealText } from '@/components/animations/RevealText';
import { PROJECTS } from '@/data/projects';
import { SITE_CONFIG } from '@/data/site';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { createBidirectionalStagger } from '@/lib/scrollStagger';
import type { ProjectCategoryGroup, ProjectIconKind, ProjectItem } from '@/types/portfolio';
import { ProjectDetailModal } from './ProjectDetailModal';

type ProjectFilter = 'ALL' | ProjectCategoryGroup;

const PROJECT_FILTERS: { key: ProjectFilter; label: string }[] = [
  { key: 'ALL', label: 'All Projects' },
  { key: 'FULLSTACK', label: 'Full-Stack & API' },
  { key: 'WEB', label: 'Client Web' },
  { key: 'MOBILE', label: 'Mobile Apps' },
];

function ProjectIcon({ kind }: { kind: ProjectIconKind }) {
  const iconClass = 'h-5 w-5 text-white';
  switch (kind) {
    case 'shield':
      return <ShieldCheck className={iconClass} />;
    case 'layers':
      return <Layers className={iconClass} />;
    case 'shopping':
      return <ShoppingBag className={iconClass} />;
    case 'globe':
      return <Globe className={iconClass} />;
    case 'terminal':
      return <Terminal className={iconClass} />;
    case 'plane':
      return <Plane className={iconClass} />;
    case 'compass':
      return <Compass className={iconClass} />;
    case 'bus':
      return <Bus className={iconClass} />;
  }
}

function ProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasPreview = Boolean(project.thumbnailSrc) && !imgFailed;

  return (
    <article className="project-card group relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--t-accent)] hover:bg-[var(--t-surface)] hover:shadow-[0_24px_55px_-24px_rgba(20,10,5,0.18)] sm:rounded-[22px] sm:p-7">
      {/* Subtle hosted-domain page preview when available; falls back to default card otherwise */}
      {hasPreview && project.thumbnailSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <img
            src={project.thumbnailSrc}
            alt={project.thumbnailAlt || project.title}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top opacity-[0.22] saturate-[0.95] transition-all duration-500 ease-out [mask-image:linear-gradient(180deg,rgba(0,0,0,0.95)_0%,rgba(0,0,0,0.62)_60%,rgba(0,0,0,0.18)_100%)] group-hover:scale-[1.03] group-hover:opacity-[0.32] dark:opacity-[0.22] dark:group-hover:opacity-[0.32]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--t-bg-soft) 22%, transparent) 0%, color-mix(in srgb, var(--t-bg-soft) 58%, transparent) 55%, color-mix(in srgb, var(--t-bg-soft) 90%, transparent) 100%)',
            }}
          />
        </div>
      )}

      <div className="relative z-10">
        {/* Card Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--t-dark)] transition-colors duration-300 group-hover:bg-[var(--t-accent-solid)]">
              <ProjectIcon kind={project.iconKind} />
            </span>
            <span className="font-display text-2xl text-[var(--t-text)]/25 transition-colors group-hover:text-[var(--t-accent)]">
              {project.index}
            </span>
          </div>

          <span className="rounded-full border border-[var(--t-border)] bg-[var(--t-surface)]/90 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-[var(--t-accent)] uppercase backdrop-blur-[2px]">
            {project.badge}
          </span>
        </div>

        {/* Title & Category */}
        <h3 className="mt-6 text-2xl font-semibold tracking-tight text-[var(--t-text)]">
          {project.title}
        </h3>
        <p className="mt-1 font-serif-editorial text-lg italic text-[var(--t-accent)]">
          {project.category}
        </p>

        {/* Concise Description */}
        <p className="mt-3 text-sm leading-relaxed text-[var(--t-text-secondary)]">
          {project.description}
        </p>

        {/* Compact Tech Pills */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--t-border)] bg-[var(--t-surface)]/90 px-2.5 py-1 font-mono text-[10px] text-[var(--t-text-secondary)]"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="rounded-full border border-[var(--t-border)] bg-[var(--t-surface)]/90 px-2.5 py-1 font-mono text-[10px] text-[var(--t-text-muted)]">
              +{project.technologies.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="relative z-10 mt-7 flex items-center justify-between gap-3 border-t border-[var(--t-border)] pt-4">
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--t-dark)] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--t-on-dark)] uppercase transition-colors hover:bg-[var(--t-accent-solid)] hover:text-[var(--t-on-accent)] dark:bg-white dark:text-[#141414] dark:hover:bg-[var(--t-accent-solid)] dark:hover:text-[var(--t-on-accent)]"
          >
            <span>{project.liveLabel || 'Open Link'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="font-mono text-[11px] text-[var(--t-text-muted)]">
            {project.urlNote}
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelect(project)}
          className="font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--t-text-secondary)] uppercase underline decoration-[var(--t-border-strong)] underline-offset-4 transition-colors hover:text-[var(--t-accent)]"
        >
          Details
        </button>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('ALL');

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'ALL') return PROJECTS;
    return PROJECTS.filter((p) => p.group === activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      createBidirectionalStagger({
        trigger: section,
        targets: '.project-card',
        start: 'top 82%',
        end: 'bottom 14%',
        stagger: 0.075,
        distance: 30,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, activeFilter]);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-[var(--t-bg)] py-14 transition-colors duration-300 sm:py-20 lg:py-24"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        {/* Hero-Consistent Editorial Container */}
        <div className="overflow-hidden rounded-[22px] border border-[var(--t-border)] bg-[var(--t-surface)] p-4 shadow-[0_24px_70px_-30px_rgba(20,10,5,0.14)] transition-colors duration-300 sm:rounded-[32px] sm:p-10 lg:p-14">
          {/* Header Row */}
          <div className="flex flex-col justify-between gap-5 border-b border-[var(--t-border)] pb-6 sm:gap-6 sm:pb-8 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] px-3.5 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-accent)]" />
                <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--t-text-secondary)] uppercase">
                  03 / Selected Work
                </span>
              </div>
              <RevealText>
                <h2 className="mt-4 font-display text-[clamp(2.6rem,6.5vw,5.2rem)] leading-[0.9] tracking-[0.01em] text-[var(--t-text)]">
                  FEATURED WORK.
                </h2>
              </RevealText>
              <p className="mt-2 font-serif-editorial text-xl italic text-[var(--t-accent)] sm:text-3xl">
                Enterprise Systems, Client Launches &amp; Mobile
              </p>
            </div>

            <div className="w-full lg:w-auto">
              <div
                className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-1.5 sm:inline-flex sm:flex-wrap sm:rounded-full"
                role="tablist"
                aria-label="Filter projects"
              >
                {PROJECT_FILTERS.map((filter) => {
                  const selected = activeFilter === filter.key;
                  return (
                    <button
                      key={filter.key}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => setActiveFilter(filter.key)}
                      className={`relative rounded-xl px-3 py-2 text-center font-mono text-[10px] tracking-[0.12em] uppercase transition-colors sm:rounded-full sm:px-4 sm:text-[11px] sm:tracking-[0.14em] ${
                        selected
                          ? 'text-[var(--t-on-dark)] dark:text-[#141414]'
                          : 'text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="project-filter-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[var(--t-dark)] dark:bg-white sm:rounded-full"
                        />
                      )}
                      <span className="relative z-10">{filter.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Compact Modern Editorial Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={setSelectedProject}
              />
            ))}

            {/* GitHub Engineering Spotlight Card */}
            {activeFilter !== 'MOBILE' && (
              <a
                href={SITE_CONFIG.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card hero-ember-gradient group relative flex flex-col justify-between overflow-hidden rounded-[22px] p-6 text-[var(--t-on-accent)] shadow-[0_24px_60px_-24px_rgba(20,10,5,0.4)] transition-transform duration-300 hover:-translate-y-1 sm:p-7"
              >
                <GrainOverlay opacity="opacity-[0.06]" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                      <Code2 className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase">
                      Open Source
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-3xl tracking-wide">
                    GITHUB PROFILE.
                  </h3>
                  <p className="mt-1 font-serif-editorial text-xl italic text-[var(--t-accent-bright)]">
                    {SITE_CONFIG.contact.githubDisplay}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed opacity-90">
                    Explore source repositories, CI/CD workflows, full-stack TypeScript builds, and engineering experiments on GitHub.
                  </p>
                </div>

                <div className="relative z-10 mt-7 flex items-center justify-between border-t border-white/20 pt-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#141414] uppercase transition-colors group-hover:bg-[var(--t-dark)] group-hover:text-[var(--t-on-dark)]">
                    <span>View GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </a>
            )}
          </div>
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
