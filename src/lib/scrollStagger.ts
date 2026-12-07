import { gsap, ScrollTrigger } from '@/lib/gsap';

interface BidirectionalStaggerOptions {
  trigger: Element;
  targets: gsap.TweenTarget;
  start?: string;
  end?: string;
  stagger?: number;
  distance?: number;
  duration?: number;
}

/**
 * Animates a group of elements smoothly upward when scrolling down into view,
 * and smoothly back in from top to bottom when scrolling back up.
 */
export function createBidirectionalStagger({
  trigger,
  targets,
  start = 'top 90%',
  end = 'bottom 12%',
  stagger = 0.08,
  distance = 56,
  duration = 0.75,
}: BidirectionalStaggerOptions) {
  const elements = gsap.utils.toArray<HTMLElement>(targets);
  if (elements.length === 0) return null;

  // Check initial viewport position so elements already above or in view stay visible
  const rect = trigger.getBoundingClientRect();
  const isInitiallyBelow = rect.top > window.innerHeight * 0.88;

  if (isInitiallyBelow) {
    gsap.set(elements, { opacity: 0, y: distance });
  } else {
    gsap.set(elements, { opacity: 1, y: 0 });
  }

  return ScrollTrigger.create({
    trigger,
    start,
    end,
    onEnter: () => {
      gsap.fromTo(
        elements,
        { opacity: 0, y: distance },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    },
    onLeave: () => {
      gsap.to(elements, {
        opacity: 0,
        y: -Math.round(distance * 0.65),
        duration: 0.42,
        stagger: stagger * 0.6,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    },
    onEnterBack: () => {
      gsap.fromTo(
        elements,
        { opacity: 0, y: -distance },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    },
    onLeaveBack: () => {
      gsap.to(elements, {
        opacity: 0,
        y: Math.round(distance * 0.65),
        duration: 0.38,
        stagger: { each: stagger * 0.5, from: 'end' },
        ease: 'power2.in',
        overwrite: 'auto',
      });
    },
  });
}
