import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Play, RotateCcw, Sparkles, Square, X } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';
import { setLenisPaused } from '@/hooks/useLenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ScrollTrigger } from '@/lib/gsap';
import { CursorArrowSvg, SwarmTriggerIcon } from './SwarmIcons';
import {
  clearAllSwarmStates,
  markTaskBuilt,
  markTasksPending,
  scanPortfolioBuildTasks,
  type SwarmBuildTask,
} from './swarmScanner';

export type SwarmSpeed = 0.5 | 1 | 2 | 3;

interface AgentMeta {
  name: string;
  color: string;
}

const AGENT_POOL: AgentMeta[] = [
  { name: 'Aria', color: '#F24E1E' },
  { name: 'Kai', color: '#A259FF' },
  { name: 'Mina', color: '#0D99FF' },
  { name: 'Devon', color: '#0ACF83' },
  { name: 'Sora', color: '#FF7262' },
  { name: 'Leo', color: '#EAB308' },
  { name: 'Zoe', color: '#EC4899' },
  { name: 'Noah', color: '#14B8A6' },
  { name: 'Eli', color: '#6366F1' },
  { name: 'Ivy', color: '#F97316' },
  { name: 'Max', color: '#06B6D4' },
  { name: 'Nora', color: '#8B5CF6' },
];

type AgentJobKind = 'orbit' | 'drag' | 'type' | 'duplicate' | 'flock';

interface AgentRuntime {
  id: number;
  name: string;
  color: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  job: AgentJobKind;
  task: SwarmBuildTask | null;
  startedAt: number;
  durationMs: number;
  progress: number;
  orbitAngle: number;
  orbitRadius: number;
  typedStyle?: CSSProperties;
}

interface RulerGuide {
  id: string;
  axis: 'x' | 'y';
  docPos: number;
  label: string;
  color: string;
  createdAt: number;
}

interface RenderSnapshot {
  agents: {
    id: number;
    name: string;
    color: string;
    x: number;
    y: number;
    job: AgentJobKind;
    progress: number;
    taskRect: { left: number; top: number; width: number; height: number } | null;
    sourceRect: { left: number; top: number; width: number; height: number } | null;
    taskKind: SwarmBuildTask['kind'] | null;
    typedText: string;
    typedStyle?: CSSProperties;
  }[];
  rulers: {
    id: string;
    axis: 'x' | 'y';
    pos: number;
    label: string;
    color: string;
    alpha: number;
  }[];
  logoHighlightRect: { left: number; top: number; width: number; height: number } | null;
}

interface SwarmRebuildOverlayProps {
  active: boolean;
  onExit: () => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function copyTextStyle(el: HTMLElement): CSSProperties {
  const cs = getComputedStyle(el);
  return {
    fontFamily: cs.fontFamily,
    fontSize: cs.fontSize,
    fontWeight: cs.fontWeight,
    fontStyle: cs.fontStyle,
    letterSpacing: cs.letterSpacing,
    lineHeight: cs.lineHeight,
    textTransform: cs.textTransform as CSSProperties['textTransform'],
    color: cs.color,
    textAlign: cs.textAlign as CSSProperties['textAlign'],
  };
}

export function SwarmRebuildOverlay({ active, onExit }: SwarmRebuildOverlayProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'wiping' | 'gathering' | 'building' | 'complete'>('idle');
  const [speed, setSpeed] = useState<SwarmSpeed>(1);
  const [touring, setTouring] = useState(false);
  const [agentCount, setAgentCount] = useState(6);
  const [progressPct, setProgressPct] = useState(0);
  const [waitingForScroll, setWaitingForScroll] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);
  const [snapshot, setSnapshot] = useState<RenderSnapshot>({
    agents: [],
    rulers: [],
    logoHighlightRect: null,
  });

  const speedRef = useRef<SwarmSpeed>(speed);
  const touringRef = useRef(touring);
  speedRef.current = speed;
  touringRef.current = touring;

  const tasksRef = useRef<SwarmBuildTask[]>([]);
  const logoElRef = useRef<HTMLElement | null>(null);
  const builtSetRef = useRef<Set<string>>(new Set());
  const claimedSetRef = useRef<Set<string>>(new Set());
  const agentsRef = useRef<AgentRuntime[]>([]);
  const rulersRef = useRef<RulerGuide[]>([]);
  const shownRulerSectionsRef = useRef<Set<string>>(new Set());
  const mouseRef = useRef({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 });
  const targetAgentCountRef = useRef(6);
  const lastScrollYRef = useRef(0);
  const lastScrollTsRef = useRef(0);
  const heroBgRevealedRef = useRef(false);

  const handleStopTour = useCallback(() => {
    setTouring(false);
  }, []);

  const handleReplay = useCallback(() => {
    setTouring(false);
    setReplaySeed((s) => s + 1);
  }, []);

  // Track user's mouse for the final flock behavior
  useEffect(() => {
    if (!active) return;
    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [active]);

  // Esc key exits Swarm Rebuild cleanly
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, onExit]);

  // Main Swarm Rebuild simulation loop
  useEffect(() => {
    if (!active) {
      setPhase('idle');
      setTouring(false);
      return;
    }

    let cancelled = false;
    let rafId = 0;

    // Pause Lenis during setup jump so we start cleanly from top at the site's logo
    setLenisPaused(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    lastScrollYRef.current = 0;
    lastScrollTsRef.current = performance.now();

    // Scan live DOM elements
    const { logoEl, tasks } = scanPortfolioBuildTasks();
    logoElRef.current = logoEl;
    tasksRef.current = tasks;
    builtSetRef.current = new Set();
    claimedSetRef.current = new Set();
    rulersRef.current = [];
    shownRulerSectionsRef.current = new Set();
    heroBgRevealedRef.current = false;
    targetAgentCountRef.current = 6;
    setAgentCount(6);
    setProgressPct(0);
    setWaitingForScroll(false);

    markTasksPending(tasks);
    document.documentElement.setAttribute('data-swarm-hero-bg', 'hidden');

    // Resume Lenis so user can scroll freely and swarm chases them
    setLenisPaused(false);

    if (reducedMotion) {
      setPhase('building');
      const timer = window.setTimeout(() => {
        if (cancelled) return;
        document.documentElement.setAttribute('data-swarm-hero-bg', 'built');
        for (const t of tasks) markTaskBuilt(t);
        setProgressPct(100);
        setPhase('complete');
      }, 320);

      return () => {
        cancelled = true;
        window.clearTimeout(timer);
        document.documentElement.removeAttribute('data-swarm-hero-bg');
        clearAllSwarmStates(tasks);
        ScrollTrigger.refresh();
      };
    }

    // Spawn initial 6 agents around viewport edges
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    agentsRef.current = AGENT_POOL.slice(0, 6).map((meta, idx) => {
      const edgeAngle = (idx / 6) * Math.PI * 2;
      return {
        id: idx,
        name: meta.name,
        color: meta.color,
        x: vw * 0.5 + Math.cos(edgeAngle) * vw * 0.48,
        y: vh * 0.45 + Math.sin(edgeAngle) * vh * 0.48,
        vx: 0,
        vy: 0,
        targetX: 80,
        targetY: 50,
        job: 'orbit',
        task: null,
        startedAt: 0,
        durationMs: 0,
        progress: 0,
        orbitAngle: (idx / 6) * Math.PI * 2,
        orbitRadius: 28 + (idx % 3) * 12,
      };
    });

    // Listen to manual scroll -> chase user and call in more agents when scrolling fast
    const onScroll = () => {
      const now = performance.now();
      const dy = Math.abs(window.scrollY - lastScrollYRef.current);
      const dt = Math.max(16, now - lastScrollTsRef.current);
      const velocity = (dy / dt) * 16; // px per frame
      lastScrollYRef.current = window.scrollY;
      lastScrollTsRef.current = now;

      if (velocity > 18) {
        const extra = Math.min(AGENT_POOL.length, 6 + Math.floor(velocity / 14));
        if (extra > targetAgentCountRef.current) {
          targetAgentCountRef.current = extra;
          setAgentCount(extra);
        }
      }
    };
    const onManualWheelOrTouch = () => {
      if (touringRef.current) {
        setTouring(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onManualWheelOrTouch, { passive: true });
    window.addEventListener('touchstart', onManualWheelOrTouch, { passive: true });

    const wipeDuration = 340;
    const gatherDuration = 720;
    const simStart = performance.now();
    let currentPhase: 'wiping' | 'gathering' | 'building' | 'complete' = 'wiping';
    setPhase('wiping');

    // Helper: check if any ancestor task in tasksRef is not yet built
    const hasUnbuiltAncestor = (task: SwarmBuildTask): boolean => {
      for (const candidate of tasksRef.current) {
        if (
          !builtSetRef.current.has(candidate.id) &&
          candidate.el !== task.el &&
          candidate.el.contains(task.el)
        ) {
          return true;
        }
      }
      return false;
    };

    const pickNextTaskForViewport = (): SwarmBuildTask | null => {
      const vpH = window.innerHeight;
      for (const t of tasksRef.current) {
        if (builtSetRef.current.has(t.id) || claimedSetRef.current.has(t.id)) continue;
        if (hasUnbuiltAncestor(t)) continue;
        const r = t.el.getBoundingClientRect();
        const inView = r.bottom >= -20 && r.top <= vpH + 40;
        if (inView) {
          return t;
        }
      }
      return null;
    };

    const spawnHelperAgentsIfNeeded = () => {
      const desired = targetAgentCountRef.current;
      while (agentsRef.current.length < desired && agentsRef.current.length < AGENT_POOL.length) {
        const idx = agentsRef.current.length;
        const meta = AGENT_POOL[idx];
        agentsRef.current.push({
          id: idx,
          name: meta.name,
          color: meta.color,
          x: idx % 2 === 0 ? -30 : window.innerWidth + 30,
          y: window.innerHeight * (0.2 + Math.random() * 0.6),
          vx: 0,
          vy: 0,
          targetX: window.innerWidth * 0.5,
          targetY: window.innerHeight * 0.5,
          job: 'orbit',
          task: null,
          startedAt: 0,
          durationMs: 0,
          progress: 0,
          orbitAngle: (idx / AGENT_POOL.length) * Math.PI * 2,
          orbitRadius: 34 + (idx % 3) * 14,
        });
      }
    };

    let lastTick = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const dtMs = Math.min(48, now - lastTick);
      lastTick = now;
      const elapsed = now - simStart;
      const sp = speedRef.current;

      spawnHelperAgentsIfNeeded();

      // Determine logo anchor position in viewport
      const logoRect = logoElRef.current?.getBoundingClientRect();
      const logoCenterX = logoRect ? logoRect.left + logoRect.width * 0.5 : 88;
      const logoCenterY = logoRect ? logoRect.top + logoRect.height * 0.5 : 48;

      if (currentPhase === 'wiping' && elapsed >= wipeDuration) {
        currentPhase = 'gathering';
        setPhase('gathering');
      } else if (
        currentPhase === 'gathering' &&
        elapsed >= wipeDuration + gatherDuration
      ) {
        currentPhase = 'building';
        setPhase('building');
        document.documentElement.setAttribute('data-swarm-hero-bg', 'built');
        heroBgRevealedRef.current = true;
      }

      const agents = agentsRef.current;

      if (currentPhase === 'wiping' || currentPhase === 'gathering') {
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          a.orbitAngle += (dtMs / 1000) * 3.2;
          a.targetX = logoCenterX + Math.cos(a.orbitAngle) * a.orbitRadius;
          a.targetY = logoCenterY + Math.sin(a.orbitAngle) * (a.orbitRadius * 0.72);
          const ease = 1 - Math.exp(-dtMs * 0.012);
          a.x += (a.targetX - a.x) * ease;
          a.y += (a.targetY - a.y) * ease;
        }
      } else if (currentPhase === 'building') {
        // Assign tasks to idle agents
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          if (!a.task) {
            const nextTask = pickNextTaskForViewport();
            if (nextTask) {
              claimedSetRef.current.add(nextTask.id);
              a.task = nextTask;
              a.startedAt = now;
              a.progress = 0;

              // Add Figma ruler guide on section entry
              if (
                nextTask.isFirstInSection &&
                !shownRulerSectionsRef.current.has(nextTask.sectionId)
              ) {
                shownRulerSectionsRef.current.add(nextTask.sectionId);
                const r = nextTask.el.getBoundingClientRect();
                rulersRef.current.push(
                  {
                    id: `ry-${nextTask.sectionId}`,
                    axis: 'y',
                    docPos: r.top + window.scrollY,
                    label: `${Math.round(r.top + window.scrollY)}px`,
                    color: a.color,
                    createdAt: now,
                  },
                  {
                    id: `rx-${nextTask.sectionId}`,
                    axis: 'x',
                    docPos: r.left + window.scrollX,
                    label: `${Math.round(r.left + window.scrollX)}px`,
                    color: a.color,
                    createdAt: now,
                  }
                );
              }

              if (nextTask.kind === 'text') {
                a.job = 'type';
                const len = Math.min(90, nextTask.textContent.length);
                a.durationMs = clamp(360 + len * 20, 420, 1500) / sp;
                a.typedStyle = copyTextStyle(nextTask.el);
              } else if (nextTask.kind === 'duplicate') {
                a.job = 'duplicate';
                a.durationMs = 520 / sp;
                a.typedStyle = undefined;
              } else {
                a.job = 'drag';
                a.durationMs = (nextTask.width > 360 ? 780 : 560) / sp;
                a.typedStyle = undefined;
              }
            } else {
              // No unclaimed task; follow mouse gently until active tasks finish
              a.job = 'flock';
              a.orbitAngle += (dtMs / 1000) * 2.2;
              a.targetX = mouseRef.current.x + Math.cos(a.orbitAngle) * (28 + (i % 3) * 14);
              a.targetY = mouseRef.current.y + Math.sin(a.orbitAngle) * (24 + (i % 3) * 12);
            }
          }

          if (a.task) {
            const taskElapsed = now - a.startedAt;
            a.progress = clamp(taskElapsed / a.durationMs, 0, 1);
            const rect = a.task.el.getBoundingClientRect();

            if (a.job === 'drag') {
              // Crosshair drags from top-left to bottom-right
              const p = 1 - Math.pow(1 - a.progress, 2);
              a.targetX = rect.left + rect.width * p;
              a.targetY = rect.top + rect.height * p;
            } else if (a.job === 'type') {
              // Caret sweeps left-to-right along text baseline
              const lines = Math.max(1, Math.round(rect.height / 28));
              const lineP = (a.progress * lines) % 1;
              const lineIdx = Math.min(lines - 1, Math.floor(a.progress * lines));
              a.targetX = rect.left + clamp(rect.width * (lines === 1 ? a.progress : lineP), 8, rect.width);
              a.targetY = rect.top + ((lineIdx + 0.65) / lines) * rect.height;
            } else if (a.job === 'duplicate') {
              const srcRect = a.task.sourceEl?.getBoundingClientRect();
              const sx = srcRect ? srcRect.left + srcRect.width * 0.5 : rect.left - 30;
              const sy = srcRect ? srcRect.top + srcRect.height * 0.5 : rect.top;
              const ex = rect.left + rect.width * 0.5;
              const ey = rect.top + rect.height * 0.5;
              const e = 1 - Math.pow(1 - a.progress, 3);
              a.targetX = sx + (ex - sx) * e;
              a.targetY = sy + (ey - sy) * e;
            }

            if (a.progress >= 1) {
              markTaskBuilt(a.task);
              builtSetRef.current.add(a.task.id);
              a.task = null;
              a.typedStyle = undefined;
            }
          }

          const followSpeed = a.task ? clamp(0.018 * sp, 0.009, 0.05) : 0.01;
          const ease = 1 - Math.exp(-dtMs * followSpeed);
          a.x += (a.targetX - a.x) * ease;
          a.y += (a.targetY - a.y) * ease;
        }

        const total = tasksRef.current.length;
        const done = builtSetRef.current.size;
        setProgressPct(total > 0 ? Math.round((done / total) * 100) : 100);

        const anyWorking = agents.some((a) => a.task !== null);
        setWaitingForScroll(!anyWorking && done < total && !touringRef.current);

        // Tour auto-scroll advances smoothly only as the current visible area finishes
        if (touringRef.current) {
          const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const vpH = window.innerHeight;
          const hasVisiblePending = tasksRef.current.some((t) => {
            if (builtSetRef.current.has(t.id)) return false;
            const r = t.el.getBoundingClientRect();
            return r.bottom >= 0 && r.top <= vpH * 0.85;
          });

          if (!hasVisiblePending) {
            const nextBelow = tasksRef.current.find((t) => !builtSetRef.current.has(t.id));
            if (nextBelow && window.scrollY < maxScroll - 2) {
              const r = nextBelow.el.getBoundingClientRect();
              const desiredDelta = Math.max(24, r.top - vpH * 0.28);
              const step = Math.min(desiredDelta * 0.045 * sp, 7.5 * sp);
              window.scrollBy(0, step);
            } else if (window.scrollY < maxScroll - 2) {
              window.scrollBy(0, 5 * sp);
            } else {
              setTouring(false);
            }
          }
        }

        if (done >= total && agents.every((a) => !a.task)) {
          currentPhase = 'complete';
          setPhase('complete');
          setWaitingForScroll(false);
          setTouring(false);
        }
      } else if (currentPhase === 'complete') {
        // Flock cursors playfully around user's mouse
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          a.job = 'flock';
          a.orbitAngle += (dtMs / 1000) * (1.8 + (i % 3) * 0.45);
          const rad = 30 + (i % 4) * 16;
          a.targetX = mouseRef.current.x + Math.cos(a.orbitAngle) * rad;
          a.targetY = mouseRef.current.y + Math.sin(a.orbitAngle) * (rad * 0.78);
          const ease = 1 - Math.exp(-dtMs * (0.008 + (i % 3) * 0.002));
          a.x += (a.targetX - a.x) * ease;
          a.y += (a.targetY - a.y) * ease;
        }
      }

      // Prune expired ruler guides (> 2.2s)
      rulersRef.current = rulersRef.current.filter((r) => now - r.createdAt < 2200);

      // Publish visual snapshot for React overlay
      setSnapshot({
        logoHighlightRect:
          (currentPhase === 'wiping' || currentPhase === 'gathering') && logoRect
            ? {
                left: logoRect.left,
                top: logoRect.top,
                width: logoRect.width,
                height: logoRect.height,
              }
            : null,
        rulers: rulersRef.current.map((r) => {
          const age = now - r.createdAt;
          const alpha = age > 1600 ? Math.max(0, 1 - (age - 1600) / 600) : 0.78;
          return {
            id: r.id,
            axis: r.axis,
            pos: r.axis === 'y' ? r.docPos - window.scrollY : r.docPos - window.scrollX,
            label: r.label,
            color: r.color,
            alpha,
          };
        }),
        agents: agents.map((a) => {
          const r = a.task ? a.task.el.getBoundingClientRect() : null;
          const sr = a.task?.sourceEl ? a.task.sourceEl.getBoundingClientRect() : null;
          let typedText = '';
          if (a.task && a.job === 'type') {
            const count = Math.max(
              1,
              Math.floor(a.task.textContent.length * clamp(a.progress, 0, 1))
            );
            typedText = a.task.textContent.slice(0, count);
          }
          return {
            id: a.id,
            name: a.name,
            color: a.color,
            x: a.x,
            y: a.y,
            job: a.job,
            progress: a.progress,
            taskRect: r
              ? { left: r.left, top: r.top, width: r.width, height: r.height }
              : null,
            sourceRect: sr
              ? { left: sr.left, top: sr.top, width: sr.width, height: sr.height }
              : null,
            taskKind: a.task?.kind ?? null,
            typedText,
            typedStyle: a.typedStyle,
          };
        }),
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onManualWheelOrTouch);
      window.removeEventListener('touchstart', onManualWheelOrTouch);
      document.documentElement.removeAttribute('data-swarm-hero-bg');
      clearAllSwarmStates(tasksRef.current);
      setLenisPaused(false);
      ScrollTrigger.refresh();
    };
  }, [active, replaySeed, reducedMotion]);

  const statusText = useMemo(() => {
    if (phase === 'wiping') return 'Clearing canvas…';
    if (phase === 'gathering') return 'Gathering at logo…';
    if (phase === 'complete') return 'Rebuilt! Move mouse';
    if (waitingForScroll) return `${agentCount} agents • ${progressPct}% • Scroll ↓`;
    return `${agentCount} agents • ${progressPct}%`;
  }, [phase, agentCount, progressPct, waitingForScroll]);

  if (!active || typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Interactive Overlay Canvas (Cursors, Marquees, Guides, Live Typed Text) */}
      <div
        data-swarm-ignore="true"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9990] overflow-hidden"
      >
        {/* Logo anchor badge during initial gather */}
        {snapshot.logoHighlightRect && (
          <div
            style={{
              left: snapshot.logoHighlightRect.left - 8,
              top: snapshot.logoHighlightRect.top - 6,
              width: snapshot.logoHighlightRect.width + 16,
              height: snapshot.logoHighlightRect.height + 12,
            }}
            className="absolute flex items-center justify-center rounded-xl border border-dashed border-[var(--t-accent)] bg-[var(--t-surface)]/85 shadow-lg backdrop-blur-sm"
          >
            <span className="font-serif-editorial text-2xl tracking-tight text-[var(--t-text)]">
              {SITE_CONFIG.brandMark}
            </span>
          </div>
        )}

        {/* Dragged Figma Ruler Guides */}
        {snapshot.rulers.map((ruler) =>
          ruler.axis === 'y' ? (
            <div
              key={ruler.id}
              style={{
                top: ruler.pos,
                opacity: ruler.alpha,
                borderColor: ruler.color,
              }}
              className="absolute inset-x-0 border-t border-dashed"
            >
              <span
                style={{ backgroundColor: ruler.color }}
                className="ml-3 -translate-y-1/2 inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white"
              >
                y:{ruler.label}
              </span>
            </div>
          ) : (
            <div
              key={ruler.id}
              style={{
                left: ruler.pos,
                opacity: ruler.alpha,
                borderColor: ruler.color,
              }}
              className="absolute inset-y-0 border-l border-dashed"
            >
              <span
                style={{ backgroundColor: ruler.color }}
                className="mt-3 -translate-x-1/2 inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white"
              >
                x:{ruler.label}
              </span>
            </div>
          )
        )}

        {/* Active Task Tool Overlays (Crosshair Drag Boxes, Pen Borders, Option-Drag Ghosts, Live Typed Text) */}
        {snapshot.agents.map((agent) => {
          if (!agent.taskRect) return null;
          const r = agent.taskRect;

          if (agent.job === 'drag') {
            const p = 1 - Math.pow(1 - agent.progress, 2);
            const curW = Math.max(4, Math.round(r.width * p));
            const curH = Math.max(4, Math.round(r.height * p));
            return (
              <div key={`tool-${agent.id}`}>
                {/* Live Selection Marquee */}
                <div
                  style={{
                    left: r.left,
                    top: r.top,
                    width: curW,
                    height: curH,
                    borderColor: agent.color,
                    backgroundColor: `${agent.color}12`,
                  }}
                  className="absolute border-[1.5px]"
                >
                  {/* Corner handles */}
                  <span
                    style={{ borderColor: agent.color }}
                    className="absolute -top-1 -left-1 h-2 w-2 border bg-white"
                  />
                  <span
                    style={{ borderColor: agent.color }}
                    className="absolute -top-1 -right-1 h-2 w-2 border bg-white"
                  />
                  <span
                    style={{ borderColor: agent.color }}
                    className="absolute -bottom-1 -left-1 h-2 w-2 border bg-white"
                  />
                  <span
                    style={{ borderColor: agent.color }}
                    className="absolute -bottom-1 -right-1 h-2 w-2 border bg-white"
                  />
                </div>

                {/* Pen-tool border trace */}
                <svg
                  style={{
                    left: r.left,
                    top: r.top,
                    width: r.width,
                    height: r.height,
                  }}
                  className="absolute overflow-visible"
                >
                  <rect
                    x="0.75"
                    y="0.75"
                    width={Math.max(1, r.width - 1.5)}
                    height={Math.max(1, r.height - 1.5)}
                    rx="14"
                    fill="none"
                    stroke={agent.color}
                    strokeWidth="1.5"
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={1 - p}
                    opacity={0.8}
                  />
                </svg>

                {/* Live W x H Size Badge */}
                <div
                  style={{
                    left: clamp(r.left + curW * 0.5, 48, window.innerWidth - 48),
                    top: clamp(r.top + curH + 6, 12, window.innerHeight - 36),
                    backgroundColor: agent.color,
                  }}
                  className="absolute -translate-x-1/2 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-white shadow"
                >
                  {curW} × {curH}
                </div>
              </div>
            );
          }

          if (agent.job === 'duplicate' && agent.sourceRect) {
            const sr = agent.sourceRect;
            const e = 1 - Math.pow(1 - agent.progress, 3);
            const gx = sr.left + (r.left - sr.left) * e;
            const gy = sr.top + (r.top - sr.top) * e;
            return (
              <div key={`tool-${agent.id}`}>
                {/* Guide line between original & duplicate */}
                <svg className="absolute inset-0 h-full w-full overflow-visible">
                  <line
                    x1={sr.left + sr.width * 0.5}
                    y1={sr.top + sr.height * 0.5}
                    x2={gx + r.width * 0.5}
                    y2={gy + r.height * 0.5}
                    stroke={agent.color}
                    strokeWidth="1.25"
                    strokeDasharray="4 3"
                  />
                </svg>
                <div
                  style={{
                    left: gx,
                    top: gy,
                    width: r.width,
                    height: r.height,
                    borderColor: agent.color,
                    backgroundColor: `${agent.color}14`,
                  }}
                  className="absolute rounded-xl border border-dashed"
                >
                  <span
                    style={{ backgroundColor: agent.color }}
                    className="absolute -top-5 left-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white"
                  >
                    ⌥ Option-drag
                  </span>
                </div>
              </div>
            );
          }

          if (agent.job === 'type') {
            return (
              <div
                key={`tool-${agent.id}`}
                style={{
                  left: r.left,
                  top: r.top,
                  width: r.width + 6,
                  minHeight: r.height,
                  ...agent.typedStyle,
                }}
                className="absolute"
              >
                <span>{agent.typedText}</span>
                <span
                  style={{ backgroundColor: agent.color }}
                  className="ml-0.5 inline-block h-[0.95em] w-[2.5px] translate-y-[0.1em] animate-pulse"
                />
              </div>
            );
          }

          return null;
        })}

        {/* Multiplayer Figma Cursors */}
        {snapshot.agents.map((agent) => (
          <div
            key={`cursor-${agent.id}`}
            style={{
              transform: `translate3d(${agent.x}px, ${agent.y}px, 0)`,
            }}
            className="absolute top-0 left-0 will-change-transform"
          >
            <CursorArrowSvg
              color={agent.color}
              crosshair={agent.job === 'drag'}
            />
            <span
              style={{ backgroundColor: agent.color }}
              className="mt-0.5 ml-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[10px] font-semibold whitespace-nowrap text-white shadow-md"
            >
              {agent.name}
            </span>
          </div>
        ))}
      </div>

      {/* Floating Swarm Rebuild Controls HUD */}
      <div
        data-swarm-ignore="true"
        role="region"
        aria-label="Swarm Rebuild controls"
        className="fixed bottom-4 left-1/2 z-[9995] flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-[var(--t-border-strong)] bg-[var(--t-surface)]/95 px-2.5 py-1.5 text-[var(--t-text)] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md sm:gap-2 sm:px-3.5"
      >
        <div className="flex items-center gap-1.5 px-1.5">
          <SwarmTriggerIcon className="h-3.5 w-3.5 text-[var(--t-accent)]" />
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--t-text-secondary)] uppercase">
            {statusText}
          </span>
        </div>

        <span className="hidden h-4 w-px bg-[var(--t-border)] sm:block" />

        {/* Tour Auto-Scroll */}
        <button
          type="button"
          onClick={() => (touring ? handleStopTour() : setTouring(true))}
          disabled={phase === 'complete'}
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase transition-colors disabled:opacity-45 ${
            touring
              ? 'bg-[var(--t-accent-solid)] text-[var(--t-on-accent)]'
              : 'border border-[var(--t-border)] bg-[var(--t-bg-soft)] text-[var(--t-text)] hover:border-[var(--t-accent)]'
          }`}
        >
          {touring ? <Square className="h-2.5 w-2.5 fill-current" /> : <Play className="h-2.5 w-2.5 fill-current" />}
          <span>Tour</span>
        </button>

        {/* Speed Selector 0.5x / 1x / 2x / 3x */}
        <div
          className="inline-flex items-center rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] p-0.5"
          role="group"
          aria-label="Rebuild speed"
        >
          {([0.5, 1, 2, 3] as SwarmSpeed[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                speed === s
                  ? 'bg-[var(--t-dark)] text-[var(--t-on-dark)] dark:bg-white dark:text-[#141414]'
                  : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>

        {/* Replay */}
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--t-border)] bg-[var(--t-bg-soft)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-[var(--t-text)] uppercase transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Replay</span>
        </button>

        {/* Go live */}
        <button
          type="button"
          onClick={onExit}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase transition-colors ${
            phase === 'complete'
              ? 'bg-[var(--t-accent-solid)] text-[var(--t-on-accent)] shadow-sm hover:opacity-90'
              : 'bg-[var(--t-dark)] text-[var(--t-on-dark)] hover:bg-[var(--t-accent-solid)] hover:text-[var(--t-on-accent)] dark:bg-white dark:text-[#141414]'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>Go live</span>
        </button>

        {/* Esc / Close */}
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit Swarm Rebuild (Esc)"
          title="Exit (Esc)"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--t-text-muted)] transition-colors hover:bg-[var(--t-bg-soft)] hover:text-[var(--t-text)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </>,
    document.body
  );
}
