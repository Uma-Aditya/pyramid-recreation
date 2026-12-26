import React, { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * Typewriter headline animation with zero layout shift (grid-stack reservation)
 * and clean StrictMode timeout cleanup.
 */
export function TypingHeadline({
  phrases = [],
  interval = 88,
  eraseSpeed = 48,
  holdMs = 2400,
  startDelay = 380,
  pauseAfterErase = 320,
  loop = true,
  className = '',
}) {
  const reduced = prefersReducedMotion();
  const [displayed, setDisplayed] = useState(reduced ? (phrases[0] || '') : '');
  const [isActiveTyping, setIsActiveTyping] = useState(false);
  const [inView, setInView] = useState(true);
  const rootRef = useRef(null);
  const timerRef = useRef(null);

  const longestPhrase = useMemo(() => {
    if (!phrases.length) return '';
    return phrases.reduce((a, b) => (a.length >= b.length ? a : b), '');
  }, [phrases]);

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
    if (reduced || !phrases.length || !inView) {
      if (reduced && phrases.length) setDisplayed(phrases[0]);
      setIsActiveTyping(false);
      return undefined;
    }

    let cancelled = false;
    let phraseIdx = 0;
    let charIdx = 0;
    let phase = 'typing'; // 'typing' | 'holding' | 'erasing'

    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const tick = () => {
      if (cancelled) return;
      if (document.visibilityState !== 'visible') {
        timerRef.current = setTimeout(tick, 250);
        return;
      }

      const current = phrases[phraseIdx] || '';
      const effectiveInterval = Math.min(interval, Math.floor(4500 / Math.max(1, current.length)));

      if (phase === 'typing') {
        setIsActiveTyping(true);
        charIdx += 1;
        setDisplayed(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          setIsActiveTyping(false);
          if (!loop && phraseIdx === phrases.length - 1) return;
          phase = 'holding';
          timerRef.current = setTimeout(tick, holdMs);
        } else {
          timerRef.current = setTimeout(tick, effectiveInterval);
        }
      } else if (phase === 'holding') {
        phase = 'erasing';
        setIsActiveTyping(true);
        timerRef.current = setTimeout(tick, eraseSpeed);
      } else if (phase === 'erasing') {
        charIdx = Math.max(0, charIdx - 1);
        setDisplayed(current.slice(0, charIdx));
        if (charIdx === 0) {
          setIsActiveTyping(false);
          phraseIdx = (phraseIdx + 1) % phrases.length;
          phase = 'typing';
          timerRef.current = setTimeout(tick, pauseAfterErase);
        } else {
          timerRef.current = setTimeout(tick, eraseSpeed);
        }
      }
    };

    timerRef.current = setTimeout(tick, startDelay);

    return () => {
      cancelled = true;
      clearTimer();
    };
  }, [eraseSpeed, holdMs, inView, interval, loop, pauseAfterErase, phrases, reduced, startDelay]);

  if (!phrases.length) return null;

  if (reduced) {
    return <span className={`rb-typing-wrap ${className}`}>{phrases[0]}</span>;
  }

  return (
    <span ref={rootRef} className={`rb-typing-wrap ${className}`}>
      <span className="sr-only">{phrases[0]}</span>
      <span className="rb-typing-stack" aria-hidden="true">
        <span className="rb-typing-sizer">{longestPhrase}</span>
        <span className="rb-typing-live">
          {displayed}
          <span
            className={`rb-typing-cursor ${isActiveTyping ? 'is-solid' : ''}`}
            aria-hidden="true"
          />
        </span>
      </span>
    </span>
  );
}
