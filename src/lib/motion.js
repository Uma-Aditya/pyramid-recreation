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

  // Observe offscreen sections once on phones instead of measuring each trigger
  // on every layout refresh. Already visible copy stays readable during startup.
  if (matchMedia('(max-width: 767px)').matches) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (prefersReducedMotion()) continue;
        const items = target.dataset.anim === 'lead' ? [target] : target.querySelectorAll('[data-anim="item"]');
        items.forEach((item, index) => item.animate(
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 320, delay: Math.min(index, 4) * 35, easing: 'ease-out', fill: 'backwards' }
        ));
      }
    });
    rootEl.querySelectorAll('[data-anim="lead"], [data-anim="group"]').forEach(element => {
      if (element.getBoundingClientRect().top > innerHeight) observer.observe(element);
    });
    return () => observer.disconnect();
  }

  const ctx = gsap.context(() => {
    gsap.utils.toArray('[data-anim="lead"]').forEach((el) => {
      gsap.from(el, {
        y: 8,
        opacity: 0,
        duration: 0.3,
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
        y: 8,
        opacity: 0,
        duration: 0.3,
        stagger: 0.03,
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
