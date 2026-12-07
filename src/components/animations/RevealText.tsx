import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface RevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function RevealText({
  children,
  className = '',
  delay = 0,
  y = 28,
}: RevealTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.9) {
        gsap.set(el, { y, opacity: 0 });
      }

      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        end: 'bottom 8%',
        onEnter: () => {
          gsap.fromTo(
            el,
            { y, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              delay,
              ease: 'power3.out',
              overwrite: 'auto',
            }
          );
        },
        onLeave: () => {
          gsap.to(el, {
            y: -18,
            opacity: 0,
            duration: 0.35,
            ease: 'power2.in',
            overwrite: 'auto',
          });
        },
        onEnterBack: () => {
          gsap.fromTo(
            el,
            { y: -y, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              delay,
              ease: 'power3.out',
              overwrite: 'auto',
            }
          );
        },
        onLeaveBack: () => {
          gsap.to(el, {
            y: 18,
            opacity: 0,
            duration: 0.35,
            ease: 'power2.in',
            overwrite: 'auto',
          });
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [delay, y, reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
