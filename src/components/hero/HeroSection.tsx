import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu } from 'lucide-react';
import heroPortrait from '@/assets/hero-portrait.png';
import { GrainOverlay } from '@/components/animations/GrainOverlay';
import { MagneticButton } from '@/components/animations/MagneticButton';
import { ParticleField } from '@/components/animations/ParticleField';
import { SwarmTriggerIcon } from '@/components/swarm/SwarmIcons';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { NAV_ITEMS, SITE_CONFIG } from '@/data/site';
import { scrollToSection } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ThemeMode } from '@/hooks/useTheme';
import { gsap } from '@/lib/gsap';

interface HeroSectionProps {
  activeSection: string;
  theme: ThemeMode;
  swarmActive: boolean;
  onToggleSwarm: () => void;
  onToggleTheme: () => void;
  onOpenDrawer: () => void;
}

export function HeroSection({
  activeSection,
  theme,
  swarmActive,
  onToggleSwarm,
  onToggleTheme,
  onOpenDrawer,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const leftLayerRef = useRef<HTMLDivElement>(null);
  const leftTiltRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const portraitTiltRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const rightContentTiltRef = useRef<HTMLDivElement>(null);
  const quoteEnterRef = useRef<HTMLDivElement>(null);
  const quoteCardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const isDesktop = window.innerWidth >= 1024;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    let cleanupPointer: (() => void) | undefined;

    const ctx = gsap.context(() => {
      // Smooth 3D entrance choreography across Z-depth layers
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out', force3D: true },
      });

      tl.fromTo(
        '.hero-orb',
        { opacity: 0, scale: 0.86 },
        { opacity: 1, scale: 1, duration: 1.2, stagger: 0.12, ease: 'power2.out' },
        0
      )
        .fromTo(
          '.hero-brand',
          { opacity: 0, y: -16 },
          { opacity: 1, y: 0, duration: 0.65 },
          0.05
        )
        .fromTo(
          '.hero-char',
          {
            yPercent: 115,
            rotateX: -60,
            z: -36,
            opacity: 0,
            transformOrigin: '50% 100% -18px',
          },
          {
            yPercent: 0,
            rotateX: 0,
            z: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.045,
            ease: 'power4.out',
          },
          0.14
        )
        .fromTo(
          '.hero-left-stagger',
          { opacity: 0, y: 24, rotateX: 8 },
          { opacity: 1, y: 0, rotateX: 0, duration: 0.75, stagger: 0.09 },
          '-=0.5'
        )
        .fromTo(
          rightCardRef.current,
          {
            opacity: 0,
            x: isDesktop ? 36 : 0,
            y: isDesktop ? 0 : 20,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
          },
          0.18
        )
        .fromTo(
          '.hero-nav-item',
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.055 },
          '-=0.62'
        )
        .fromTo(
          ['.hero-right-stagger', quoteEnterRef.current],
          { opacity: 0, y: 20, rotateX: 8 },
          { opacity: 1, y: 0, rotateX: 0, duration: 0.7, stagger: 0.08 },
          '-=0.52'
        )
        .fromTo(
          portraitRef.current,
          {
            opacity: 0,
            scale: 0.94,
            y: 28,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
          },
          0.12
        );

      // Scrubbed 3D depth parallax as the user scrolls past the hero
      if (isDesktop) {
        if (bgLayerRef.current) {
          gsap.to(bgLayerRef.current, {
            yPercent: -10,
            scale: 1.05,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }

        if (portraitRef.current) {
          gsap.to(portraitRef.current, {
            y: -10,
            scale: 1.03,
            transformOrigin: '50% 100%',
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.55,
            },
          });
        }

        if (leftLayerRef.current) {
          gsap.to(leftLayerRef.current, {
            y: -40,
            rotateX: 4,
            opacity: 0.45,
            transformPerspective: 1400,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: '12% top',
              end: 'bottom top',
              scrub: 0.65,
            },
          });
        }
      }

      // Smooth pointer-driven 3D parallax across depth planes (gsap.quickTo)
      if (isDesktop && isFinePointer) {
        const quickOpts = { duration: 0.75, ease: 'power3.out' } as const;

        const bgX = bgLayerRef.current
          ? gsap.quickTo(bgLayerRef.current, 'x', { duration: 1.0, ease: 'power3.out' })
          : null;
        const bgY = bgLayerRef.current
          ? gsap.quickTo(bgLayerRef.current, 'y', { duration: 1.0, ease: 'power3.out' })
          : null;

        const leftX = leftTiltRef.current
          ? gsap.quickTo(leftTiltRef.current, 'x', quickOpts)
          : null;
        const leftY = leftTiltRef.current
          ? gsap.quickTo(leftTiltRef.current, 'y', quickOpts)
          : null;
        const leftRX = leftTiltRef.current
          ? gsap.quickTo(leftTiltRef.current, 'rotateX', quickOpts)
          : null;
        const leftRY = leftTiltRef.current
          ? gsap.quickTo(leftTiltRef.current, 'rotateY', quickOpts)
          : null;

        const portraitX = portraitTiltRef.current
          ? gsap.quickTo(portraitTiltRef.current, 'x', { duration: 0.65, ease: 'power3.out' })
          : null;
        const portraitY = portraitTiltRef.current
          ? gsap.quickTo(portraitTiltRef.current, 'y', { duration: 0.65, ease: 'power3.out' })
          : null;
        const portraitRX = portraitTiltRef.current
          ? gsap.quickTo(portraitTiltRef.current, 'rotateX', { duration: 0.65, ease: 'power3.out' })
          : null;
        const portraitRY = portraitTiltRef.current
          ? gsap.quickTo(portraitTiltRef.current, 'rotateY', { duration: 0.65, ease: 'power3.out' })
          : null;

        const rightRX = rightContentTiltRef.current
          ? gsap.quickTo(rightContentTiltRef.current, 'rotateX', quickOpts)
          : null;
        const rightRY = rightContentTiltRef.current
          ? gsap.quickTo(rightContentTiltRef.current, 'rotateY', quickOpts)
          : null;
        const rightX = rightContentTiltRef.current
          ? gsap.quickTo(rightContentTiltRef.current, 'x', quickOpts)
          : null;
        const rightY = rightContentTiltRef.current
          ? gsap.quickTo(rightContentTiltRef.current, 'y', quickOpts)
          : null;

        const quoteX = quoteCardRef.current
          ? gsap.quickTo(quoteCardRef.current, 'x', { duration: 0.6, ease: 'power3.out' })
          : null;
        const quoteY = quoteCardRef.current
          ? gsap.quickTo(quoteCardRef.current, 'y', { duration: 0.6, ease: 'power3.out' })
          : null;
        const quoteRX = quoteCardRef.current
          ? gsap.quickTo(quoteCardRef.current, 'rotateX', { duration: 0.6, ease: 'power3.out' })
          : null;
        const quoteRY = quoteCardRef.current
          ? gsap.quickTo(quoteCardRef.current, 'rotateY', { duration: 0.6, ease: 'power3.out' })
          : null;

        if (leftTiltRef.current) {
          gsap.set(leftTiltRef.current, { transformPerspective: 1200 });
        }
        if (portraitTiltRef.current) {
          gsap.set(portraitTiltRef.current, {
            transformPerspective: 1200,
            transformOrigin: '50% 100%',
          });
        }
        if (rightContentTiltRef.current) {
          gsap.set(rightContentTiltRef.current, { transformPerspective: 1400 });
        }
        if (quoteCardRef.current) {
          gsap.set(quoteCardRef.current, { transformPerspective: 1100 });
        }

        const handleMouseMove = (e: MouseEvent) => {
          const rect = section.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 to 1

          bgX?.(-nx * 18);
          bgY?.(-ny * 14);

          leftX?.(nx * 7);
          leftY?.(ny * 5);
          leftRY?.(nx * 3.2);
          leftRX?.(-ny * 2.4);

          portraitX?.(nx * 14);
          portraitY?.(Math.max(-6, ny * 6));
          portraitRY?.(nx * 3.4);
          portraitRX?.(-ny * 2.0);

          rightX?.(nx * 6);
          rightY?.(ny * 4);
          rightRY?.(nx * 2.4);
          rightRX?.(-ny * 1.8);

          quoteX?.(nx * 10);
          quoteY?.(ny * 7);
          quoteRY?.(nx * 3.5);
          quoteRX?.(-ny * 2.6);
        };

        const handleMouseLeave = () => {
          bgX?.(0);
          bgY?.(0);
          leftX?.(0);
          leftY?.(0);
          leftRX?.(0);
          leftRY?.(0);
          portraitX?.(0);
          portraitY?.(0);
          portraitRX?.(0);
          portraitRY?.(0);
          rightX?.(0);
          rightY?.(0);
          rightRX?.(0);
          rightRY?.(0);
          quoteX?.(0);
          quoteY?.(0);
          quoteRX?.(0);
          quoteRY?.(0);
        };

        section.addEventListener('mousemove', handleMouseMove, { passive: true });
        section.addEventListener('mouseleave', handleMouseLeave);

        cleanupPointer = () => {
          section.removeEventListener('mousemove', handleMouseMove);
          section.removeEventListener('mouseleave', handleMouseLeave);
        };
      }
    }, sectionRef);

    return () => {
      cleanupPointer?.();
      ctx.revert();
    };
  }, [reducedMotion]);

  const headlineChars = SITE_CONFIG.heroHeadline.split('');

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-ember-gradient relative min-h-screen w-full overflow-hidden text-[var(--t-on-accent)] lg:h-screen lg:min-h-[700px] lg:max-h-[960px]"
    >
      {/* Subtle tonal geometric curves matching editorial background depth */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
      >
        <div
          style={{
            background: 'radial-gradient(circle, var(--t-grad-glow-rgba) 0%, transparent 70%)',
          }}
          className="hero-orb absolute -top-28 left-[22%] h-[420px] w-[420px] rounded-full"
        />
        <div
          style={{ backgroundColor: 'var(--t-orb-ring)' }}
          className="hero-orb absolute -bottom-32 left-[14%] h-[460px] w-[460px] rounded-full border border-white/[0.06]"
        />
        <div
          style={{
            background: 'linear-gradient(135deg, var(--t-grad-glow-rgba) 0%, transparent 70%)',
          }}
          className="hero-orb absolute top-[18%] left-[26%] h-[360px] w-[360px] rounded-full"
        />
      </div>

      <GrainOverlay opacity="opacity-[0.04]" />
      <ParticleField hostRef={sectionRef} className="z-[1]" />

      {/* DESKTOP & TABLET-LG SPLIT LAYOUT */}
      <div className="relative z-10 flex h-full w-full flex-col lg:block">
        {/* TOP BRAND BAR (Mobile + Desktop Left) */}
        <div className="flex items-center justify-between px-6 pt-6 sm:px-10 lg:absolute lg:top-8 lg:left-10 lg:z-30 lg:p-0 xl:left-14">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            className="hero-brand group inline-flex items-center gap-2.5"
            aria-label="Bakeer Ahamed Home"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/35 bg-white/15 backdrop-blur-sm transition-colors group-hover:border-white group-hover:bg-white/25">
              <img
                src="/android-chrome-192x192.png"
                alt="Bakeer Ahamed"
                className="h-full w-full object-cover object-top"
              />
            </span>
            <span className="font-serif-editorial text-2xl tracking-tight text-[var(--t-on-accent)]">
              {SITE_CONFIG.brandMark}
            </span>
          </a>

          {/* Mobile Menu & Theme Triggers */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[var(--t-on-accent-muted)] uppercase sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-accent-bright)]" />
              Available
            </span>
            <button
              type="button"
              onClick={onToggleSwarm}
              data-swarm-ignore="true"
              title="Swarm Rebuild (Alt+Shift+S)"
              aria-label={swarmActive ? 'Exit Swarm Rebuild' : 'Start Swarm Rebuild'}
              aria-pressed={swarmActive}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all active:scale-95 ${
                swarmActive
                  ? 'border-white bg-white text-[#141414] shadow-lg'
                  : 'border-white/25 bg-white/10 text-[var(--t-on-accent)] backdrop-blur-sm hover:border-white hover:bg-white/20'
              }`}
            >
              <SwarmTriggerIcon className="h-4 w-4" />
            </button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="ember" />
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#141414] shadow-lg transition-transform active:scale-95"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* LEFT EDITORIAL COLUMN (Accent Canvas) */}
        <div
          ref={leftLayerRef}
          className="relative z-10 flex flex-col justify-between px-5 pt-7 pb-4 will-change-transform sm:px-10 sm:pt-10 sm:pb-6 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[50%] lg:px-10 lg:pt-28 lg:pb-10 xl:px-14"
        >
          <div
            ref={leftTiltRef}
            className="flex h-full flex-col justify-between will-change-transform"
          >
          <div className="my-auto max-w-lg lg:pt-4">
            {/* Oversized Condensed Headline with 3D perspective char flip */}
            <div style={{ perspective: '900px' }}>
              <h1
                aria-label={SITE_CONFIG.heroHeadline}
                className="font-display text-[clamp(4.2rem,18vw,7.5rem)] leading-[0.86] tracking-[0.01em] text-[var(--t-on-accent)] select-none lg:text-[clamp(6.4rem,9.5vw,9.8rem)]"
              >
                <span
                  style={{ transformStyle: 'preserve-3d' }}
                  className="inline-flex overflow-hidden py-1"
                >
                  {headlineChars.map((char, idx) => (
                    <span key={`${char}-${idx}`} className="hero-char inline-block will-change-transform">
                      {char}
                    </span>
                  ))}
                </span>
              </h1>
            </div>

            <div>
              <p className="hero-left-stagger mt-3.5 max-w-[330px] text-sm leading-relaxed font-normal text-[var(--t-on-accent-muted)] sm:mt-5 sm:text-lg lg:mt-6">
                {SITE_CONFIG.heroLeftCopy}
              </p>

              <div className="hero-left-stagger mt-5 sm:mt-7 lg:mt-8">
                <MagneticButton
                  onClick={() => scrollToSection('work')}
                  className="group inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-[11px] font-semibold tracking-[0.16em] text-[#141414] uppercase shadow-[0_18px_40px_-10px_rgba(30,8,2,0.5)] transition-all duration-300 hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)] sm:px-7 sm:py-3.5 sm:text-xs"
                >
                  <span>{SITE_CONFIG.heroLeftCta}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </MagneticButton>
              </div>
            </div>
          </div>

          {/* Bottom Technology Indicators */}
          <div className="hero-left-stagger mt-8 hidden items-center gap-3 lg:flex">
            <span
              style={{ boxShadow: '0 0 12px var(--t-accent-bright)' }}
              className="inline-flex h-2 w-2 rounded-full bg-[var(--t-accent-bright)]"
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {SITE_CONFIG.heroTechIndicators.map((tech, idx) => (
                <span
                  key={tech}
                  className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-[var(--t-on-accent-muted)] uppercase"
                >
                  <span>{tech}</span>
                  {idx < SITE_CONFIG.heroTechIndicators.length - 1 && (
                    <span className="opacity-40">/</span>
                  )}
                </span>
              ))}
            </div>
          </div>
          </div>
        </div>

        {/* CENTER OVERLAPPING EDITORIAL PORTRAIT (Behind white panel on mobile, in front on desktop) */}
        <div className="pointer-events-none relative z-10 -mb-6 flex w-full justify-center sm:-mb-10 md:-mb-12 lg:z-30 lg:absolute lg:inset-x-0 lg:-bottom-6 lg:mb-0 lg:h-[86%] lg:items-end xl:h-[90%] 2xl:h-[93%]">
          <div
            ref={portraitRef}
            className="pointer-events-none relative flex w-[82%] max-w-[340px] items-end justify-center will-change-transform sm:w-[68%] sm:max-w-[440px] md:w-[60%] md:max-w-[500px] lg:h-full lg:w-auto lg:max-w-none"
          >
            <div
              ref={portraitTiltRef}
              className="relative flex h-full w-full items-end justify-center will-change-transform"
            >
              {/* Subtle warm radial rim highlight behind shoulders */}
              <div
                aria-hidden="true"
                style={{
                  background: 'radial-gradient(circle, var(--t-grad-glow-rgba) 0%, transparent 70%)',
                }}
                className="absolute bottom-[10%] left-[10%] h-[62%] w-[68%] rounded-full"
              />

              {!imgError ? (
                <img
                  src={heroPortrait}
                  alt="Bakeer Ahamed — Full-Stack Software Engineer"
                  onError={() => setImgError(true)}
                  className="relative z-10 block h-auto w-full object-contain object-bottom drop-shadow-[0_24px_48px_rgba(24,6,2,0.34)] lg:h-full lg:w-auto lg:max-w-none"
                  loading="eager"
                  decoding="sync"
                />
              ) : (
                <div className="relative z-10 flex h-[380px] w-[280px] flex-col items-center justify-end rounded-t-full bg-[var(--t-dark)] p-8 text-[var(--t-on-dark)] shadow-2xl lg:h-[78%] lg:w-[340px]">
                  <span className="font-display text-7xl text-[var(--t-accent-hover)]">
                    {SITE_CONFIG.brandMark}
                  </span>
                  <span className="mt-2 font-mono text-xs tracking-widest text-white/60 uppercase">
                    {SITE_CONFIG.fullName}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT INSET WHITE / DARK EDITORIAL PANEL */}
        <div
          ref={rightCardRef}
          className="relative z-20 mx-3.5 mb-4 flex flex-col justify-between rounded-[22px] border border-[var(--t-border)] bg-[var(--t-surface)] px-5 pt-7 pb-6 text-[var(--t-text)] shadow-[0_28px_80px_-20px_rgba(30,8,2,0.45)] transition-colors duration-300 will-change-transform sm:mx-8 sm:mb-8 sm:px-9 sm:pt-10 sm:pb-10 md:mx-10 md:pt-12 lg:z-10 lg:isolate lg:absolute lg:top-4 lg:right-4 lg:bottom-4 lg:m-0 lg:w-[50%] lg:rounded-[26px] lg:px-10 lg:py-9 xl:w-[49%] xl:px-12 xl:py-10"
        >
          {/* Minimal Navigation (Desktop) */}
          <div className="hidden items-center justify-end gap-5 lg:flex xl:gap-7">
            <nav aria-label="Hero navigation" className="flex items-center gap-6 xl:gap-8">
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
                    className={`hero-nav-item relative font-mono text-[11px] font-medium tracking-[0.2em] transition-colors ${
                      isActive
                        ? 'text-[var(--t-accent)]'
                        : 'text-[var(--t-text-secondary)] hover:text-[var(--t-accent)]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="hero-nav-item flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleSwarm}
                data-swarm-ignore="true"
                title="Swarm Rebuild (Alt+Shift+S)"
                aria-label={swarmActive ? 'Exit Swarm Rebuild' : 'Start Swarm Rebuild'}
                aria-pressed={swarmActive}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all active:scale-95 ${
                  swarmActive
                    ? 'border-[var(--t-accent)] bg-[var(--t-accent-solid)] text-[var(--t-on-accent)] shadow-md'
                    : 'border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] hover:border-[var(--t-accent-solid)] hover:text-[var(--t-accent)]'
                }`}
              >
                <SwarmTriggerIcon className="h-4 w-4" />
              </button>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} variant="surface" />
              <button
                type="button"
                onClick={onOpenDrawer}
                aria-label="Open full navigation index"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] transition-colors hover:border-[var(--t-accent-solid)] hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)] dark:hover:bg-[var(--t-accent-solid)] dark:hover:text-[var(--t-on-accent)]"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right-Column Professional Identity */}
          <div
            ref={rightContentTiltRef}
            className="relative z-30 pt-2 will-change-transform lg:my-auto lg:ml-auto lg:w-[68%] lg:pt-0 xl:w-[66%] 2xl:w-[62%]"
          >
            <div className="hero-right-stagger inline-flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--t-accent)] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--t-accent)]" />
              </span>
              <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-[var(--t-text-muted)] uppercase">
                {SITE_CONFIG.availability}
              </span>
            </div>

            <h2 className="hero-right-stagger mt-4 text-3xl leading-[1.06] font-semibold tracking-tight text-[var(--t-text)] sm:text-4xl xl:text-[2.5rem]">
              {SITE_CONFIG.roleHeadlinePrimary}
            </h2>

            <p className="hero-right-stagger mt-1 font-serif-editorial text-2xl italic text-[var(--t-accent)] sm:text-[1.75rem]">
              {SITE_CONFIG.roleHeadlineAccent}
            </p>

            <p className="hero-right-stagger mt-3 font-mono text-[11px] tracking-[0.14em] text-[var(--t-text-muted)] uppercase">
              {SITE_CONFIG.roleSubtitle}
            </p>
          </div>

          {/* Bottom-Right Editorial Statement Box */}
          <div
            ref={quoteEnterRef}
            className="relative z-30 mt-7 lg:mt-0 lg:ml-auto lg:w-[48%] xl:w-[46%]"
          >
            <div
              ref={quoteCardRef}
              className="rounded-2xl border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-5 shadow-[0_16px_40px_-20px_rgba(20,10,5,0.14)] transition-colors will-change-transform sm:p-6"
            >
              <span
                aria-hidden="true"
                className="block font-serif-editorial text-4xl leading-none text-[var(--t-accent)]"
              >
                &ldquo;
              </span>
              <p className="-mt-1 text-sm leading-relaxed text-[var(--t-text-secondary)]">
                {SITE_CONFIG.heroRightCopy}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--t-border)] pt-3">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--t-text)] uppercase">
                    {SITE_CONFIG.fullName}
                  </p>
                  <p className="font-mono text-[10px] tracking-[0.12em] text-[var(--t-text-muted)] uppercase">
                    {SITE_CONFIG.location} • {SITE_CONFIG.currentRoleSummary.company}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--t-dark)] font-display text-sm tracking-wider text-[var(--t-on-dark)] dark:bg-[var(--t-accent-solid)] dark:text-[var(--t-on-accent)]">
                  {SITE_CONFIG.initials}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Tech Indicators Strip */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--t-border)] pt-4 lg:hidden">
            {SITE_CONFIG.heroTechIndicators.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-[var(--t-bg-soft)] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[var(--t-text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
