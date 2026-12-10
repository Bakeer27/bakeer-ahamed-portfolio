export type SwarmTaskKind = 'box' | 'text' | 'duplicate' | 'media';

export interface SwarmBuildTask {
  id: string;
  el: HTMLElement;
  sectionId: string;
  kind: SwarmTaskKind;
  textContent: string;
  sourceEl?: HTMLElement;
  docTop: number;
  docLeft: number;
  width: number;
  height: number;
  isFirstInSection: boolean;
}

const SECTION_IDS = ['hero', 'about', 'skills', 'work', 'experience', 'services', 'contact'];

function isVisibleElement(el: HTMLElement): boolean {
  if (el.closest('[data-swarm-ignore]')) return false;
  const style = getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const rect = el.getBoundingClientRect();
  return rect.width >= 8 && rect.height >= 8;
}

function getNormalizedText(el: HTMLElement): string {
  const aria = el.getAttribute('aria-label');
  if (el.tagName === 'H1' && aria) return aria;
  return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
}

/**
 * Scans the live portfolio DOM in top-to-bottom order into design-tool build tasks
 * (boxes/cards, typed headlines/copy, Option-dragged siblings, and media frames).
 */
export function scanPortfolioBuildTasks(): {
  logoEl: HTMLElement | null;
  tasks: SwarmBuildTask[];
} {
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const logoEl =
    (document.querySelector('#hero .hero-brand') as HTMLElement | null) ||
    (document.querySelector('header button') as HTMLElement | null);

  const seen = new Set<HTMLElement>();
  const tasks: SwarmBuildTask[] = [];
  let counter = 0;

  const pushTask = (
    el: HTMLElement,
    sectionId: string,
    kind: SwarmTaskKind,
    isFirstInSection: boolean,
    sourceEl?: HTMLElement
  ) => {
    if (seen.has(el) || !isVisibleElement(el)) return;
    const rect = el.getBoundingClientRect();
    const textContent = kind === 'text' ? getNormalizedText(el) : '';
    if (kind === 'text' && !textContent) return;

    seen.add(el);
    tasks.push({
      id: `swarm-task-${counter++}`,
      el,
      sectionId,
      kind,
      textContent,
      sourceEl,
      docTop: rect.top + scrollY,
      docLeft: rect.left + scrollX,
      width: rect.width,
      height: rect.height,
      isFirstInSection,
    });
  };

  for (const sectionId of SECTION_IDS) {
    const section = document.getElementById(sectionId);
    if (!section || !isVisibleElement(section)) continue;

    let firstMarked = false;
    const markFirst = () => {
      if (!firstMarked) {
        firstMarked = true;
        return true;
      }
      return false;
    };

    // 1. Structural cards, panels, and media containers
    const boxCandidates = section.querySelectorAll<HTMLElement>(
      [
        '.project-card',
        '[class*="rounded-[22px]"]',
        '[class*="rounded-[26px]"]',
        '[class*="rounded-[32px]"]',
        '[class*="rounded-2xl"]',
        '[class*="rounded-3xl"]',
        'img',
      ].join(', ')
    );

    const cardTrack: HTMLElement[] = [];
    boxCandidates.forEach((el) => {
      if (!isVisibleElement(el)) return;
      if (el.closest('[aria-hidden="true"]')) return;
      const rect = el.getBoundingClientRect();
      // Skip tiny icon boxes (< 44px) unless it's a hero portrait / image
      if (el.tagName !== 'IMG' && (rect.width < 80 || rect.height < 56)) return;
      // Skip full-section outer container if it spans almost entire viewport width & > 900px tall
      if (rect.width > window.innerWidth * 0.9 && rect.height > 900) return;

      const isCardDuplicate =
        el.classList.contains('project-card') && cardTrack.length > 0;
      const prevCard = isCardDuplicate ? cardTrack[cardTrack.length - 1] : undefined;
      if (el.classList.contains('project-card')) {
        cardTrack.push(el);
      }

      pushTask(
        el,
        sectionId,
        isCardDuplicate ? 'duplicate' : el.tagName === 'IMG' ? 'media' : 'box',
        markFirst(),
        prevCard
      );
    });

    // 2. Navigation links & interactive pill buttons (Option-dragged after the first)
    const navAndActionEls = section.querySelectorAll<HTMLElement>(
      'nav a, [role="tablist"] button, a[class*="rounded-full"], button[class*="rounded-full"]'
    );
    let prevPill: HTMLElement | undefined;
    navAndActionEls.forEach((el) => {
      if (!isVisibleElement(el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width < 28 || rect.height < 20) return;
      if (prevPill && el.parentElement === prevPill.parentElement) {
        pushTask(el, sectionId, 'duplicate', markFirst(), prevPill);
      } else {
        pushTask(el, sectionId, 'box', markFirst());
      }
      prevPill = el;
    });

    // 3. Headlines, editorial subheadings, and key paragraphs
    const textEls = section.querySelectorAll<HTMLElement>('h1, h2, h3, p');
    textEls.forEach((el) => {
      if (!isVisibleElement(el)) return;
      if (el.closest('[aria-hidden="true"]')) return;
      // Avoid duplicate tasks inside already-captured buttons/links
      if (el.closest('a, button')) return;
      const text = getNormalizedText(el);
      if (text.length < 2) return;
      pushTask(el, sectionId, 'text', markFirst());
    });

    // 4. Tech pills / list items / footer badges (Option-dragged)
    const badgeEls = section.querySelectorAll<HTMLElement>(
      'li, span[class*="rounded-full"]'
    );
    let prevBadge: HTMLElement | undefined;
    badgeEls.forEach((el) => {
      if (!isVisibleElement(el)) return;
      if (el.closest('[aria-hidden="true"]')) return;
      if (seen.has(el)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width < 24 || rect.height < 16) return;
      if (el.closest('.project-card')) {
        // Let project cards reveal their inner badges cleanly or Option-drag a subset
        if (prevBadge && el.parentElement === prevBadge.parentElement) {
          pushTask(el, sectionId, 'duplicate', false, prevBadge);
        } else {
          pushTask(el, sectionId, 'box', false);
        }
      } else if (prevBadge && el.parentElement === prevBadge.parentElement) {
        pushTask(el, sectionId, 'duplicate', false, prevBadge);
      } else {
        pushTask(el, sectionId, 'text', false);
      }
      prevBadge = el;
    });
  }

  // Sort strictly by visual vertical order, then left-to-right
  tasks.sort((a, b) => {
    const dy = a.docTop - b.docTop;
    if (Math.abs(dy) > 24) return dy;
    return a.docLeft - b.docLeft;
  });

  // Recompute firstInSection after visual sort so ruler guides appear once per section
  const seenSections = new Set<string>();
  for (const task of tasks) {
    if (!seenSections.has(task.sectionId)) {
      seenSections.add(task.sectionId);
      task.isFirstInSection = true;
    } else {
      task.isFirstInSection = false;
    }
  }

  return { logoEl, tasks };
}

export function markTasksPending(tasks: SwarmBuildTask[]) {
  document.documentElement.classList.add('swarm-rebuild-active');
  for (const t of tasks) {
    t.el.setAttribute('data-swarm-state', 'pending');
  }
}

export function markTaskBuilt(task: SwarmBuildTask) {
  task.el.setAttribute('data-swarm-state', 'built');
}

export function clearAllSwarmStates(tasks: SwarmBuildTask[]) {
  document.documentElement.classList.remove('swarm-rebuild-active');
  for (const t of tasks) {
    t.el.removeAttribute('data-swarm-state');
  }
}
