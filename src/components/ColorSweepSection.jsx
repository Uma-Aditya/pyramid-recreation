import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

export function ColorSweepSection() {
  const trackRef = useRef(null);
  const wordRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const word = wordRef.current;
    const stage = stageRef.current;
    if (!track || !word || !stage || prefersReducedMotion()) return;

    const pine = getComputedStyle(stage).getPropertyValue('--pine').trim();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          // Keep zooming as the stage scrolls away and the proof section comes into view.
          end: 'bottom 48%',
          scrub: true,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(word, {
        scale: () => window.innerWidth < 768 ? 6.5 : 13,
        ease: 'power2.in',
        duration: 1,
      }, 0);
      tl.to(stage, {
        backgroundColor: pine,
        ease: 'none',
        duration: 0.55,
      }, 0.37);
      tl.to(word, {
        color: pine,
        opacity: 0,
        duration: 0.16,
        ease: 'power1.in',
      }, 0.84);
    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={trackRef} className="color-sweep-track">
      <div ref={stageRef} className="color-sweep-stage">
        <div ref={wordRef} className="color-sweep-word" aria-hidden="true">
          OUTCOMES
        </div>
        <h2 className="sr-only">Delivering measurable educational outcomes</h2>
      </div>
    </section>
  );
}
