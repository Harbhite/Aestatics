import gsap from 'gsap';

// Framer Motion physics-based spring presets tuned for drafting-table tactility
export const SPRINGS = {
  // Crisp mechanical plate snap (buttons, tabs, swatches)
  detent: { type: 'spring' as const, stiffness: 520, damping: 36, mass: 0.7 },
  // Drafting sheet slide (panels, drawers, views)
  sheet: { type: 'spring' as const, stiffness: 280, damping: 30, mass: 0.9 },
  // Gentle floating elevation (hero 3D icons, cards)
  buoyant: { type: 'spring' as const, stiffness: 180, damping: 22, mass: 1.1 },
  // Micro-indicator tracking (active underline / segmented pill)
  indicator: { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.6 },
  // Elastic settle for data bars & nodes
  datum: { type: 'spring' as const, stiffness: 210, damping: 26, mass: 0.85 },
};

export const EASINGS = {
  editorial: [0.16, 1, 0.3, 1] as const,
  drafting: [0.22, 1, 0.36, 1] as const,
  quick: [0.4, 0, 0.2, 1] as const,
};

// GSAP named easing curves matching our physics language
export const GSAP_CURVES = {
  editorialOut: 'power4.out',
  plateSnap: 'expo.out',
  smoothSettle: 'power3.inOut',
};

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function staggerDraftReveal(elements: gsap.TweenTarget, delay = 0) {
  if (prefersReducedMotion()) {
    gsap.set(elements, { opacity: 1, y: 0, clearProps: 'transform' });
    return;
  }
  gsap.fromTo(
    elements,
    { opacity: 0, y: 18 },
    {
      opacity: 1,
      y: 0,
      duration: 0.72,
      delay,
      stagger: 0.055,
      ease: GSAP_CURVES.editorialOut,
      clearProps: 'transform',
    }
  );
}
