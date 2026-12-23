import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Signature Color Sweep Typography Transition:
 * - Oversized editorial headline ("OUTCOMES") scales smoothly past viewport bounds.
 * - Background morphs seamlessly from limestone (#E9E7DC) to solid pine (#244231),
 *   and text morphs to #244231 while fading out at peak scale so there is zero seam.
 */
export function ColorSweepSection() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const wordRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const word = wordRef.current;
    if (!track || !stage || !word || prefersReducedMotion()) return;

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      // Stage background morphs from solid limestone (#E9E7DC) to solid pine (#244231)
      tl.fromTo(
        stage,
        { backgroundColor: '#e9e7dc' },
        { backgroundColor: '#244231', ease: 'none', duration: 0.85 },
        0
      );

      // Oversized headline scales up beyond viewport & morphs color into #244231
      tl.fromTo(
        word,
        { scale: 1, color: '#17201b', opacity: 1 },
        {
          scale: isMobile ? 6.5 : 13,
          color: '#244231',
          ease: 'power2.in',
          duration: 1,
        },
        0
      );

      // Fade word out cleanly in the final 25% so no letterform edge hangs over Section D
      tl.to(
        word,
        {
          opacity: 0,
          ease: 'power1.in',
          duration: 0.25,
        },
        0.75
      );
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={trackRef}
      aria-label="Color Sweep Transition"
      className="color-sweep-track"
    >
      <div ref={stageRef} className="color-sweep-stage">
        <div ref={wordRef} className="color-sweep-word" aria-hidden="true">
          OUTCOMES
        </div>
        <h2 className="sr-only">Delivering measurable educational outcomes</h2>
      </div>
    </section>
  );
}
