import React, { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * ReactBits-inspired RotatingText micro-animation.
 * Uses a CSS grid stack so container width/height never shifts when phrases swap.
 */
export function RotatingText({
  texts = [],
  interval = 2800,
  className = '',
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const rootRef = useRef(null);
  const reduced = prefersReducedMotion();

  const longestText = useMemo(() => {
    if (!texts.length) return '';
    return texts.reduce((a, b) => (a.length >= b.length ? a : b), '');
  }, [texts]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || paused || !inView || texts.length <= 1) return undefined;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setIndex((prev) => (prev + 1) % texts.length);
      }
    }, interval);
    return () => clearInterval(id);
  }, [interval, inView, paused, reduced, texts.length]);

  if (!texts.length) return null;

  if (reduced) {
    return <span className={`rb-rotating-text ${className}`}>{texts[0]}</span>;
  }

  return (
    <span
      ref={rootRef}
      className={`rb-rotating-text ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="sr-only">{texts[0]}</span>
      <span className="rb-rotating-stack" aria-hidden="true">
        <span className="rb-rotating-sizer">{longestText}</span>
        <span key={index} className="rb-rotating-word">
          {texts[index]}
        </span>
      </span>
    </span>
  );
}
