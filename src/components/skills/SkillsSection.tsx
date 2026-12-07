import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { GrainOverlay } from '@/components/animations/GrainOverlay';
import { MARQUEE_TECHNOLOGIES, SKILL_CATEGORIES } from '@/data/skills';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { SkillCategoryKey } from '@/types/portfolio';
import { Capability3DCard } from './Capability3DCard';

type FilterTab = 'ALL' | SkillCategoryKey;

const FILTER_TABS: { key: FilterTab; label: string; index: string }[] = [
  { key: 'ALL', label: 'All Disciplines', index: '00' },
  { key: 'LANGUAGES', label: 'Languages', index: '01' },
  { key: 'FRONTEND_MOBILE', label: 'Frontend & Mobile', index: '02' },
  { key: 'BACKEND_APIS', label: 'Backend & APIs', index: '03' },
  { key: 'DATA_REALTIME', label: 'Data & Caching', index: '04' },
  { key: 'SECURITY_TESTING', label: 'Security & Testing', index: '05' },
  { key: 'DEVOPS_TOOLS', label: 'DevOps & Tools', index: '06' },
];

export function SkillsSection() {
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');

  const selectedCategory = useMemo(
    () => SKILL_CATEGORIES.find((cat) => cat.key === activeTab) ?? null,
    [activeTab]
  );

  const marqueeDoubled = useMemo(
    () => [...MARQUEE_TECHNOLOGIES, ...MARQUEE_TECHNOLOGIES],
    []
  );

  return (
    <section
      id="skills"
      className="relative overflow-x-clip bg-[var(--t-bg)] py-14 transition-colors duration-300 sm:py-20 lg:py-24"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        {/* Hero-Consistent Outer Split Container (overflow-visible so 3D zoomed-in cards fly freely from viewer's side) */}
        <div
          style={{ perspective: '1000px' }}
          className="rounded-[26px] border border-[var(--t-border)] bg-[var(--t-surface)] shadow-[0_28px_80px_-28px_rgba(20,10,5,0.16)] transition-colors duration-300 sm:rounded-[32px]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT BURNT-ORANGE CORE CAPABILITIES PANEL — Z-Depth Zoom-In-to-Out from Viewer's Side */}
            <motion.div
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 0,
                      x: 0,
                      y: 0,
                      z: 260,
                      scale: 1.85,
                      rotateX: 6,
                      rotateY: 0,
                    }
              }
              whileInView={{
                opacity: 1,
                x: 0,
                y: 0,
                z: 0,
                scale: 1,
                rotateX: 0,
                rotateY: 0,
              }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{
                duration: reducedMotion ? 0 : 0.78,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                transformPerspective: 850,
                transformStyle: 'preserve-3d',
              }}
              className="hero-ember-gradient relative flex flex-col justify-between overflow-hidden rounded-t-[26px] p-5 text-[var(--t-on-accent)] sm:rounded-t-[32px] sm:p-10 lg:col-span-4 lg:rounded-tl-[32px] lg:rounded-tr-none lg:rounded-bl-none lg:p-11"
            >
              <GrainOverlay opacity="opacity-[0.04]" />
              <div
                aria-hidden="true"
                style={{
                  background: 'radial-gradient(circle, var(--t-grad-glow-rgba) 0%, transparent 70%)',
                }}
                className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full"
              />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-accent-bright)]" />
                  <span className="font-mono text-[10px] tracking-[0.22em] opacity-90 uppercase">
                    02 / Technical Stack
                  </span>
                </div>

                <h2 className="mt-5 font-display text-[clamp(2.8rem,5.4vw,4.6rem)] leading-[0.88] tracking-[0.01em]">
                  CORE CAPABILITIES.
                </h2>

                <p className="mt-2 font-serif-editorial text-2xl italic text-[var(--t-accent-bright)]">
                  Web, Backend &amp; Mobile
                </p>

                <p className="mt-4 text-sm leading-relaxed opacity-90">
                  Select a discipline to inspect specific tools, frameworks, and
                  production workflows.
                </p>
              </div>

              {/* Interactive Vertical Discipline Selector */}
              <div
                role="tablist"
                aria-label="Technical capabilities"
                className="relative z-10 mt-8 flex flex-wrap gap-2 lg:flex-col lg:gap-1.5"
              >
                {FILTER_TABS.map((tab) => {
                  const selected = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`group flex items-center justify-between rounded-full px-4 py-2.5 text-left transition-all duration-200 lg:w-full lg:rounded-xl ${
                        selected
                          ? 'bg-white text-[#141414] shadow-lg'
                          : 'bg-white/10 text-[var(--t-on-accent)] hover:bg-white/20'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`font-mono text-[10px] ${
                            selected ? 'text-[var(--t-accent-solid)]' : 'text-[var(--t-accent-bright)]'
                          }`}
                        >
                          {tab.index}
                        </span>
                        <span className="text-xs font-semibold tracking-wide sm:text-sm">
                          {tab.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        className={`hidden h-3.5 w-3.5 transition-transform lg:inline-block ${
                          selected
                            ? 'text-[var(--t-accent-solid)]'
                            : 'opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* RIGHT 3D EDITORIAL BENTO SHEET */}
            <div className="flex flex-col justify-between bg-transparent p-4 sm:p-10 lg:col-span-8 lg:p-12">
              <AnimatePresence mode="wait">
                {!selectedCategory ? (
                  <motion.div
                    key="all-disciplines"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ perspective: '1000px' }}
                    className="grid grid-cols-1 gap-4 md:grid-cols-2"
                  >
                    {SKILL_CATEGORIES.map((category, idx) => (
                      <Capability3DCard
                        key={category.key}
                        index={idx}
                        onClick={() => setActiveTab(category.key)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveTab(category.key);
                          }
                        }}
                        className="group cursor-pointer rounded-[20px] border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-5 hover:border-[var(--t-accent)] hover:bg-[var(--t-surface)] hover:shadow-[0_24px_55px_-20px_rgba(217,72,15,0.22)] sm:p-6"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-semibold text-[var(--t-accent)]">
                              0{idx + 1}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-[var(--t-text-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--t-accent)]" />
                          </div>

                          <h3 className="mt-3 text-lg font-semibold tracking-tight text-[var(--t-text)] sm:text-xl">
                            {category.label}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--t-text-muted)]">
                            {category.summary}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--t-border)] pt-4">
                          {category.items.map((tech) => (
                            <span
                              key={tech.name}
                              className="rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--t-text)]"
                            >
                              {tech.name}
                            </span>
                          ))}
                        </div>
                      </Capability3DCard>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key={selectedCategory.key}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--t-border)] pb-6">
                        <div>
                          <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-[var(--t-accent)] uppercase">
                            Focused Discipline
                          </span>
                          <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--t-text)] sm:text-3xl">
                            {selectedCategory.label}
                          </h3>
                          <p className="mt-1.5 text-sm text-[var(--t-text-secondary)]">
                            {selectedCategory.summary}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTab('ALL')}
                          className="rounded-full border border-[var(--t-border-strong)] bg-[var(--t-bg-soft)] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--t-text)] uppercase transition-colors hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)] dark:hover:border-[var(--t-accent-solid)] dark:hover:bg-[var(--t-accent-solid)] dark:hover:text-[var(--t-on-accent)]"
                        >
                          View All
                        </button>
                      </div>

                      <div
                        style={{ perspective: '1000px' }}
                        className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                      >
                        {selectedCategory.items.map((tech, idx) => (
                          <Capability3DCard
                            key={tech.name}
                            index={idx}
                            className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-5 hover:border-[var(--t-accent)] hover:bg-[var(--t-surface)]"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-base font-semibold text-[var(--t-text)]">
                                  {tech.name}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-[var(--t-text-muted)]">
                                  {tech.role}
                                </p>
                              </div>
                              <span className="font-mono text-xs font-semibold text-[var(--t-accent)]">
                                0{idx + 1}
                              </span>
                            </div>
                          </Capability3DCard>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Dark Obsidian Marquee Strip */}
          <div className="overflow-hidden rounded-b-[26px] border-t border-[var(--t-border)] bg-[var(--t-dark)] py-4 text-[var(--t-on-dark)] sm:rounded-b-[32px]">
            <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
              {marqueeDoubled.map((item, idx) => (
                <span key={`${item}-${idx}`} className="flex items-center gap-8">
                  <span className="font-display text-2xl tracking-wide opacity-90 sm:text-3xl">
                    {item.toUpperCase()}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[var(--t-accent-hover)]" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
