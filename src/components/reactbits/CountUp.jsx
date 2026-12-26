import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * ReactBits-inspired CountUp micro-animation.
 * Triggers once when scrolled into view; renders final value immediately if reduced-motion is set.
 */
export function CountUp({
  to,
  from = 0,
  duration = 1100,
  suffix = '',
  className = '',
}) {
  const reduced = prefersReducedMotion();
  const [value, setValue] = useState(reduced ? to : from);
  const elRef = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      setValue(to);
      return undefined;
    }

    const el = elRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setValue(to);
      return undefined;
    }

    let rafId = null;
    const startCount = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        // Ease-out cubic: crisp deceleration without overshoot
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(from + (to - from) * eased);
        setValue(current);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startCount();
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [duration, from, reduced, to]);

  return (
    <span ref={elRef} className={className}>
      {value}
      {suffix}
    </span>
  );
}
