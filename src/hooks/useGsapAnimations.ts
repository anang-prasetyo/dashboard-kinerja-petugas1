import { useLayoutEffect, RefObject } from 'react';
import gsap from 'gsap';

export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Runs a GSAP fade-in / reveal animation inside a scoped gsap.context().
 * Safely reverts on unmount or dependency changes.
 */
export function useGsapScope(
  containerRef: RefObject<HTMLElement | null>,
  callback: (ctx: gsap.Context) => void,
  deps: React.DependencyList
) {
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      return;
    }

    const ctx = gsap.context((self) => {
      callback(self);
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Animates an element fading out before triggering a callback (e.g., closing a modal or leaving a view).
 */
export function animateFadeOut(
  target: gsap.TweenTarget | null,
  onComplete: () => void,
  options?: { duration?: number; y?: number; scale?: number }
) {
  if (!target || prefersReducedMotion()) {
    onComplete();
    return;
  }

  gsap.killTweensOf(target);
  gsap.to(target, {
    opacity: 0,
    y: options?.y ?? -6,
    scale: options?.scale ?? 1,
    duration: options?.duration ?? 0.2,
    ease: 'power2.in',
    onComplete,
  });
}
