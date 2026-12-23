import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * React Bits–inspired BlurText component (aligned with Master Prompt 4.4):
 * Reveals headline words/characters with fade, upward slide, and blur reduction.
 * Provides a single complete string to screen readers and respects prefers-reduced-motion.
 */
export function BlurText({
  text = '',
  as: Tag = 'h1',
  animateBy = 'words',
  delay = 45,
  className = '',
}) {
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const segments =
    animateBy === 'chars' ? Array.from(text) : text.split(/(\s+)/);

  let animIndex = 0;

  return (
    <Tag
      ref={containerRef}
      aria-label={text}
      className={`rb-blur-text ${visible ? 'is-visible' : ''} ${className}`.trim()}
    >
      <span aria-hidden="true" className="rb-blur-text-inner">
        {segments.map((segment, idx) => {
          const isSpace = /^\s+$/.test(segment);
          if (isSpace) {
            return <React.Fragment key={idx}>{segment}</React.Fragment>;
          }
          const currentDelay = animIndex * delay;
          animIndex += 1;
          return (
            <span
              key={idx}
              className="rb-blur-segment"
              style={{ transitionDelay: `${currentDelay}ms` }}
            >
              {segment}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
