import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { scrollToSection } from '@/hooks/useLenis';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setVisible(false);
        return;
      }
      const progress = window.scrollY / scrollable;
      setVisible(progress >= 0.2);
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => scrollToSection('hero')}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 14, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.92 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: 'var(--t-accent-solid)',
            color: 'var(--t-on-accent)',
          }}
          className="fixed right-3.5 bottom-14 z-40 inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.16em] uppercase shadow-[0_14px_32px_-8px_rgba(20,10,5,0.4)] backdrop-blur-md transition-transform hover:-translate-y-0.5 active:scale-95 sm:right-6 sm:bottom-6"
        >
          <span>Top</span>
          <ArrowUp className="h-3.5 w-3.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
