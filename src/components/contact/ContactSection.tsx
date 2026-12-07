import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { GrainOverlay } from '@/components/animations/GrainOverlay';
import { MagneticButton } from '@/components/animations/MagneticButton';
import { NAV_ITEMS, SITE_CONFIG } from '@/data/site';
import { scrollToSection } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, ScrollTrigger } from '@/lib/gsap';

export function ContactSection() {
  const footerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || reducedMotion) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.contact-rise', footer);
      if (items.length === 0) return;

      const rect = footer.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.9) {
        gsap.set(items, { opacity: 0, y: 56 });
      }

      ScrollTrigger.create({
        trigger: footer,
        start: 'top 88%',
        onEnter: () => {
          gsap.fromTo(
            items,
            { opacity: 0, y: 56 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.075,
              ease: 'power3.out',
              overwrite: 'auto',
            }
          );
        },
        onLeaveBack: () => {
          gsap.to(items, {
            opacity: 0,
            y: 48,
            duration: 0.38,
            stagger: { each: 0.04, from: 'end' },
            ease: 'power2.in',
            overwrite: 'auto',
          });
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.contact.email}`;
    }
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="hero-ember-gradient relative overflow-hidden rounded-t-[28px] text-[var(--t-on-accent)] sm:rounded-t-[36px]"
    >
      <GrainOverlay opacity="opacity-[0.04]" />

      <div className="relative z-10 w-full px-5 pt-16 pb-20 sm:px-10 sm:pt-28 sm:pb-12 lg:px-14 lg:pt-32 xl:px-20">
        <div className="contact-rise flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-current" />
            <span className="font-mono text-xs tracking-[0.22em] opacity-80 uppercase">
              06 / Get In Touch
            </span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] opacity-90 uppercase">
            <MapPin className="h-3.5 w-3.5 text-[var(--t-accent-bright)]" />
            <span>{SITE_CONFIG.contact.location}</span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="contact-rise">
              <h2 className="font-display text-[clamp(3.2rem,8.5vw,7.4rem)] leading-[0.88] tracking-[0.01em]">
                {SITE_CONFIG.contact.headline}
              </h2>
            </div>

            <p className="contact-rise mt-6 font-serif-editorial text-3xl italic opacity-95 sm:text-4xl">
              {SITE_CONFIG.contact.supporting}
            </p>

            <div className="contact-rise mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton
                href={`mailto:${SITE_CONFIG.contact.email}`}
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-xs font-semibold tracking-[0.16em] text-[#141414] uppercase shadow-[0_20px_50px_-15px_rgba(20,5,0,0.5)] transition-colors hover:bg-[var(--t-dark)] hover:text-[var(--t-on-dark)]"
              >
                <Mail className="h-4 w-4 text-[var(--t-accent-solid)] transition-colors group-hover:text-[var(--t-accent-glow)]" />
                <span>Send an Email</span>
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                href={SITE_CONFIG.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/35 bg-white/15 px-6 py-4 font-mono text-xs tracking-[0.16em] uppercase transition-colors hover:bg-white hover:text-[#141414]"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </div>

          {/* Direct Channels from CV */}
          <div className="contact-rise rounded-2xl border border-white/18 bg-[#140703]/70 p-6 text-white lg:col-span-5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/65 uppercase">
              Direct Contact — {SITE_CONFIG.contact.location}
            </p>

            <div className="mt-5 space-y-4">
              {/* Email */}
              <div className="contact-rise flex items-center justify-between gap-3 border-b border-white/12 pb-3.5">
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--t-accent-bright)]" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">Email</p>
                    <p className="truncate font-mono text-[11px] text-white/75">
                      {SITE_CONFIG.contact.email}
                    </p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-white uppercase transition-colors hover:bg-white hover:text-[#141414]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--t-accent-glow)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Phone */}
              <a
                href={`tel:${SITE_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                className="contact-rise group flex items-center justify-between border-b border-white/12 pb-3.5 transition-colors hover:border-white/40"
              >
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[var(--t-accent-bright)]" />
                  <div>
                    <p className="text-sm font-medium text-white">Phone</p>
                    <p className="font-mono text-[11px] text-white/75">
                      {SITE_CONFIG.contact.phone}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </a>

              {/* LinkedIn */}
              <a
                href={SITE_CONFIG.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-rise group flex items-center justify-between border-b border-white/12 pb-3.5 transition-colors hover:border-white/40"
              >
                <div className="flex items-center gap-3">
                  <Linkedin className="h-4 w-4 text-[var(--t-accent-bright)]" />
                  <div>
                    <p className="text-sm font-medium text-white">LinkedIn</p>
                    <p className="font-mono text-[11px] text-white/75">
                      {SITE_CONFIG.contact.linkedinDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </a>

              {/* GitHub */}
              <a
                href={SITE_CONFIG.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-rise group flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Code2 className="h-4 w-4 text-[var(--t-accent-bright)]" />
                  <div>
                    <p className="text-sm font-medium text-white">GitHub</p>
                    <p className="font-mono text-[11px] text-white/75">
                      {SITE_CONFIG.contact.githubDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Footer */}
        <div className="contact-rise mt-20 flex flex-col items-start justify-between gap-6 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white font-display text-lg text-[#141414]">
              {SITE_CONFIG.brandMark}
            </span>
            <div>
              <p className="text-sm font-semibold">{SITE_CONFIG.fullName}</p>
              <p className="font-mono text-[10px] tracking-[0.16em] opacity-75 uppercase">
                {SITE_CONFIG.roleTitle}
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.sectionId}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.sectionId);
                }}
                className="font-mono text-[11px] tracking-[0.18em] opacity-75 uppercase transition-opacity hover:opacity-100"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
