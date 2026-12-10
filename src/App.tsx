import { useEffect, useState } from 'react';
import { AboutSection } from '@/components/about/AboutSection';
import { ContactSection } from '@/components/contact/ContactSection';
import { ExperienceSection } from '@/components/experience/ExperienceSection';
import { HeroSection } from '@/components/hero/HeroSection';
import { NavigationDrawer } from '@/components/navigation/NavigationDrawer';
import { StickyNav } from '@/components/navigation/StickyNav';
import { ProjectsSection } from '@/components/projects/ProjectsSection';
import { ServicesSection } from '@/components/services/ServicesSection';
import { SkillsSection } from '@/components/skills/SkillsSection';
import { SwarmRebuildOverlay } from '@/components/swarm/SwarmRebuildOverlay';
import { ScrollToTop } from '@/components/ui/ScrollToTop';
import { ThemeCustomizer } from '@/components/ui/ThemeCustomizer';
import { useLenis } from '@/hooks/useLenis';
import { useTheme } from '@/hooks/useTheme';
import { useThemeCustomizer } from '@/hooks/useThemeCustomizer';
import { ScrollTrigger } from '@/lib/gsap';

const TRACKED_SECTIONS = ['hero', 'work', 'about', 'skills', 'experience', 'services', 'contact'];

export function App() {
  useLenis();
  const { theme, preference, setTheme, toggleTheme } = useTheme();
  const { config, updateField, applyPreset, resetTheme } = useThemeCustomizer(theme);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [swarmActive, setSwarmActive] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setSwarmActive((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyNav(window.scrollY > window.innerHeight * 0.72);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-38% 0px -45% 0px',
        threshold: 0.01,
      }
    );

    for (const id of TRACKED_SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen bg-[var(--t-bg)] text-[var(--t-text)] transition-colors duration-300">
      <StickyNav
        visible={showStickyNav}
        layout={config.navLayout}
        activeSection={activeSection}
        theme={theme}
        swarmActive={swarmActive}
        onToggleSwarm={() => setSwarmActive((prev) => !prev)}
        onToggleTheme={toggleTheme}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <NavigationDrawer
        open={drawerOpen}
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClose={() => setDrawerOpen(false)}
      />

      <main>
        <HeroSection
          activeSection={activeSection}
          theme={theme}
          swarmActive={swarmActive}
          onToggleSwarm={() => setSwarmActive((prev) => !prev)}
          onToggleTheme={toggleTheme}
          onOpenDrawer={() => setDrawerOpen(true)}
        />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <ServicesSection />
      </main>

      <ContactSection />

      <ScrollToTop />

      <ThemeCustomizer
        themeMode={theme}
        themePreference={preference}
        onSetThemePreference={setTheme}
        config={config}
        onUpdateField={updateField}
        onApplyPreset={applyPreset}
        onReset={resetTheme}
      />

      <SwarmRebuildOverlay active={swarmActive} onExit={() => setSwarmActive(false)} />
    </div>
  );
}

export default App;
