import { useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { SERVICES } from '@/data/experience';
import { scrollToSection } from '@/hooks/useLenis';

export function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState<string>('01');

  return (
    <section
      id="services"
      className="relative bg-[var(--t-bg)] pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        {/* Crisp Floating Editorial Sheet */}
        <div className="overflow-hidden rounded-[22px] border border-[var(--t-border)] bg-[var(--t-surface)] p-4 shadow-[0_24px_70px_-30px_rgba(20,10,5,0.14)] sm:rounded-[32px] sm:p-10 lg:p-14">
          <div className="flex flex-col justify-between gap-6 border-b border-[var(--t-border)] pb-10 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] px-3.5 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--t-accent)]" />
                <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--t-text-secondary)] uppercase">
                  05 / Capabilities
                </span>
              </div>
              <h2 className="mt-4 font-display text-[clamp(2.8rem,6.5vw,5.4rem)] leading-[0.9] tracking-[0.01em] text-[var(--t-text)]">
                SERVICES.
              </h2>
              <p className="mt-2 font-serif-editorial text-2xl italic text-[var(--t-accent)] sm:text-3xl">
                What I Build &amp; Deliver
              </p>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="inline-flex w-fit items-center gap-2.5 rounded-full bg-[var(--t-dark)] px-6 py-3 font-mono text-xs font-medium tracking-[0.16em] text-[var(--t-on-dark)] uppercase hover:bg-[var(--t-accent-solid)] hover:text-[var(--t-on-accent)] dark:bg-white dark:text-[#141414] dark:hover:bg-[var(--t-accent-solid)] dark:hover:text-[var(--t-on-accent)]"
            >
              <span>Discuss a Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {SERVICES.map((service) => {
              const isOpen = activeIndex === service.index;
              return (
                <div
                  key={service.index}
                  onMouseEnter={() => setActiveIndex(service.index)}
                  className={`overflow-hidden rounded-2xl border ${
                    isOpen
                      ? 'hero-ember-gradient border-transparent text-[var(--t-on-accent)] shadow-[0_18px_45px_-18px_rgba(20,10,5,0.4)]'
                      : 'border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] hover:border-[var(--t-accent)]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === service.index ? '' : service.index
                      )
                    }
                    className="flex w-full items-center justify-between gap-3 px-4 py-5 text-left sm:gap-4 sm:px-8 sm:py-7"
                  >
                    <div className="flex items-baseline gap-3 sm:gap-8">
                      <span
                        className={`font-mono text-xs font-medium tracking-[0.18em] ${
                          isOpen ? 'text-[var(--t-accent-bright)]' : 'text-[var(--t-accent)]'
                        }`}
                      >
                        {service.index}
                      </span>
                      <h3 className="text-lg font-semibold tracking-tight sm:text-2xl lg:text-3xl">
                        {service.title}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        isOpen
                          ? 'bg-white text-[#141414]'
                          : 'border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text)]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="grid grid-cols-1 gap-6 px-5 pb-7 sm:px-8 md:grid-cols-12 md:pl-20">
                      <p className="text-sm leading-relaxed opacity-90 sm:text-base md:col-span-7">
                        {service.summary}
                      </p>
                      <div className="flex flex-wrap items-start gap-2 md:col-span-5 md:justify-end">
                        {service.deliverables.map((item) => (
                          <span
                            key={item}
                            className="rounded-full bg-white px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#141414]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
