import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const CARD_THEMES = [
  'is-theme-pine',
  'is-theme-teal',
  'is-theme-terracotta',
  'is-theme-sand',
];

/**
 * 3D Sticky Stacking Cards (Prompts 4.2 & 4.14):
 * Cards stick in a 3D perspective deck on desktop as the next card slides over them,
 * scaling/tilting/dimming buried cards. Falls back to a clean vertical list on mobile
 * and when prefers-reduced-motion is enabled.
 */
export function StackingCards3D({ items = [], className = '' }) {
  const stackRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    if (prefersReducedMotion() || !stackRef.current) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 768px)', () => {
        const cards = cardRefs.current.filter(Boolean);
        cards.forEach((card, idx) => {
          if (idx >= cards.length - 1) return;
          const nextCard = cards[idx + 1];
          const tiltZ = idx % 2 === 0 ? -1.4 : 1.4;

          gsap.to(card, {
            scale: 0.93 - (cards.length - 1 - idx) * 0.01,
            rotateX: -5,
            rotateZ: tiltZ,
            filter: 'brightness(0.84)',
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 85%',
              end: 'top 25%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });

        requestAnimationFrame(() => ScrollTrigger.refresh());
      });
    }, stackRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [items.length]);

  return (
    <div ref={stackRef} className={`stack3d-deck ${className}`.trim()}>
      {items.map((item, idx) => {
        const themeClass = CARD_THEMES[idx % CARD_THEMES.length];
        return (
          <div
            key={item.figure}
            className="stack3d-slot"
            style={{ '--stack-idx': idx }}
          >
            <article
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={`stack3d-card ${themeClass}`}
            >
              <div className="stack3d-card-top">
                <span className="stack3d-figure">{item.figure}</span>
                <span className="stack3d-index">
                  {String(idx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
              </div>
              <p className="stack3d-context">{item.context}</p>
            </article>
          </div>
        );
      })}
    </div>
  );
}
