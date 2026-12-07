import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { GrainOverlay } from '@/components/animations/GrainOverlay';
import { RevealText } from '@/components/animations/RevealText';
import { ADDITIONAL_EXPERIENCES, EXPERIENCES } from '@/data/experience';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap } from '@/lib/gsap';
import { createBidirectionalStagger } from '@/lib/scrollStagger';

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const line = lineRef.current;
    if (!section || !line || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section.querySelector('.timeline-container'),
            start: 'top 75%',
            end: 'bottom 70%',
            scrub: true,
          },
        }
      );

      createBidirectionalStagger({
        trigger: section,
        targets: '.experience-card',
        start: 'top 82%',
        end: 'bottom 14%',
        stagger: 0.1,
        distance: 32,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative bg-[var(--t-bg)] py-14 transition-colors duration-300 sm:py-20 lg:py-24"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        {/* Split Layout matching Hero: Accent Left Panel + Floating Timeline Sheet */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Left Sticky Accent Gradient Panel */}
          <div className="hero-ember-gradient relative overflow-hidden rounded-[22px] p-5 text-[var(--t-on-accent)] shadow-[0_28px_80px_-28px_rgba(40,12,4,0.35)] sm:rounded-[30px] sm:p-10 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
            <GrainOverlay opacity="opacity-[0.04]" />
            <div
              aria-hidden="true"
              style={{
                background: 'radial-gradient(circle, var(--t-grad-glow-rgba) 0%, transparent 70%)',
              }}
              className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full"
            />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-accent-bright)]" />
                <span className="font-mono text-[10px] tracking-[0.22em] opacity-90 uppercase">
                  04 / Career &amp; Practice
                </span>
              </div>

              <RevealText>
                <h2 className="mt-5 font-display text-[clamp(2.8rem,5.8vw,4.8rem)] leading-[0.9] tracking-[0.01em]">
                  EXPERIENCE.
                </h2>
              </RevealText>

              <p className="mt-2 font-serif-editorial text-2xl italic text-[var(--t-accent-bright)]">
                Full-Stack &amp; Mobile Engineering
              </p>

              <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-90 sm:text-base">
                Production experience across Next.js, NestJS, PostgreSQL, Redis,
                Laravel, and React Native (Expo) web and mobile platforms.
              </p>

              {/* Additional Experience Cards */}
              <div className="mt-8 space-y-3 border-t border-white/15 pt-6">
                <p className="font-mono text-[10px] font-medium tracking-[0.2em] opacity-80 uppercase">
                  Additional Experience
                </p>
                {ADDITIONAL_EXPERIENCES.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-5 text-[var(--t-text)] shadow-lg transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                      <span className="rounded-full bg-[var(--t-bg-soft)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--t-accent)]">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--t-text-secondary)]">
                      {item.description}
                    </p>
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-medium tracking-[0.12em] text-[var(--t-accent)] uppercase hover:text-[var(--t-text)]"
                      >
                        <span>{item.urlLabel || 'View Profile'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Floating Timeline Sheet */}
          <div className="rounded-[22px] border border-[var(--t-border)] bg-[var(--t-surface)] p-4 shadow-[0_24px_70px_-30px_rgba(20,10,5,0.14)] transition-colors duration-300 sm:rounded-[30px] sm:p-10 lg:col-span-7 lg:p-12">
            <div className="timeline-container relative pl-6 sm:pl-12">
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-2 w-px bg-[var(--t-border)] sm:left-3.5"
              />
              <div
                ref={lineRef}
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(to bottom, var(--t-accent-solid), var(--t-accent-hover))',
                }}
                className="absolute top-2 bottom-2 left-2 w-[2px] origin-top sm:left-3.5"
              />

              <div className="space-y-6 sm:space-y-8">
                {EXPERIENCES.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="experience-card relative rounded-2xl border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-4 transition-colors duration-300 hover:border-[var(--t-accent)] sm:p-8"
                  >
                    {/* Timeline Node */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-6 -left-[22px] flex h-4 w-4 items-center justify-center rounded-full border-2 sm:top-8 sm:-left-[42px] ${
                        idx === 0
                          ? 'border-[var(--t-accent-solid)] bg-[var(--t-accent-solid)]'
                          : 'border-[var(--t-text-muted)] bg-[var(--t-surface)]'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    </span>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[var(--t-surface)] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.18em] text-[var(--t-accent)] uppercase shadow-2xs">
                        {idx === 0 && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-accent)]" />
                        )}
                        {exp.statusLabel}
                      </span>
                      <span className="font-mono text-xs text-[var(--t-text-muted)]">
                        {exp.period}
                      </span>
                    </div>

                    <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[var(--t-text)] sm:text-3xl">
                      {exp.role}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-serif-editorial text-2xl italic text-[var(--t-accent)]">
                        {exp.company}
                      </p>
                      <span className="font-mono text-[11px] text-[var(--t-text-muted)]">
                        {exp.location}
                      </span>
                    </div>

                    <ul className="mt-5 space-y-2">
                      {exp.responsibilities.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--t-text-secondary)]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-accent)]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--t-border)] pt-5">
                      {exp.stack.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] px-3 py-1 font-mono text-[11px] text-[var(--t-text-secondary)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
