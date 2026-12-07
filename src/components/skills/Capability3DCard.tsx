import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Capability3DCardProps {
  children: ReactNode;
  index: number;
  className?: string;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

export function Capability3DCard({
  children,
  index,
  className = '',
  onClick,
  role,
  tabIndex,
  onKeyDown,
}: Capability3DCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 10;
    const rotateX = (0.5 - py) * 8;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!cardRef.current) return;
      cardRef.current.style.transition =
        'transform 110ms ease-out, box-shadow 250ms ease, border-color 250ms ease';
      cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (!cardRef.current) return;
    cardRef.current.style.transition =
      'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease, border-color 300ms ease';
    cardRef.current.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
  };

  return (
    <motion.div
      initial={
        reducedMotion
          ? { opacity: 1 }
          : {
              opacity: 0,
              x: 0,
              y: 0,
              z: 280,
              scale: 1.95,
              rotateX: 7,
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
        delay: reducedMotion ? 0 : index * 0.07,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{
        transformPerspective: 850,
        transformStyle: 'preserve-3d',
      }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onClick={onClick}
        role={role}
        tabIndex={tabIndex}
        onKeyDown={onKeyDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative h-full overflow-hidden shadow-[0_14px_34px_-18px_rgba(20,10,5,0.22),0_2px_0_0_rgba(255,255,255,0.7)_inset] dark:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.65),0_1px_0_0_rgba(255,255,255,0.08)_inset] ${className}`}
      >
        {/* Inner 3D elevated content layer */}
        <div
          style={{ transform: 'translateZ(16px)' }}
          className="relative z-10 flex h-full flex-col justify-between"
        >
          {children}
        </div>
      </div>
    </motion.div>
  );
}
