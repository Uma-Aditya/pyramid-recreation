import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Coordinates Pixel Arc-style editorial sectional animations across any page:
 * - [data-anim="lead"]: section headings / leads rising cleanly into place
 * - [data-anim="group"] with [data-anim="item"]: staggered row/card entrances
 */
export function initSectionAnimations(rootEl) {
  if (!rootEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    gsap.utils.toArray('[data-anim="lead"]').forEach((el) => {
      gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      });
    });

    gsap.utils.toArray('[data-anim="group"]').forEach((group) => {
      const items = group.querySelectorAll('[data-anim="item"]');
      if (!items.length) return;
      gsap.from(items, {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          once: true,
        },
      });
    });
  }, rootEl);

  return () => ctx.revert();
}
