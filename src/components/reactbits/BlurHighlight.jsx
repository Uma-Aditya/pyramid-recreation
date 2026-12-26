import React, { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

function splitByHighlights(text, highlights = []) {
  if (!text || !highlights.length) return [{ text, mark: false, order: 0 }];

  const escaped = highlights
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return [{ text, mark: false, order: 0 }];

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  let markOrder = 0;

  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const isMatch = highlights.some(
        (h) => h.toLowerCase() === part.toLowerCase()
      );
      if (isMatch) {
        markOrder += 1;
        return { text: part, mark: true, order: markOrder };
      }
      return { text: part, mark: false, order: 0 };
    });
}

/**
 * Custom BlurHighlight component inspired by React Bits Pro Blur Highlight.
 * Smoothly unblurs a paragraph on scroll-enter and sweeps muted editorial highlights
 * across key phrases. Respects prefers-reduced-motion.
 */
export function BlurHighlight({
  text,
  highlights = [],
  tone = 'gold',
  className = '',
}) {
  const reduced = prefersReducedMotion();
  const [revealed, setRevealed] = useState(reduced);
  const elRef = useRef(null);

  const segments = useMemo(() => splitByHighlights(text, highlights), [text, highlights]);

  useEffect(() => {
    if (reduced) {
      setRevealed(true);
      return undefined;
    }
    const el = elRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <p
      ref={elRef}
      className={`rb-blur-highlight ${revealed ? 'is-revealed' : ''} ${className}`.trim()}
    >
      {segments.map((seg, idx) =>
        seg.mark ? (
          <mark
            key={idx}
            className={`rb-blur-mark is-tone-${tone}`}
            style={{ '--mark-delay': `${220 + (seg.order - 1) * 140}ms` }}
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </p>
  );
}
