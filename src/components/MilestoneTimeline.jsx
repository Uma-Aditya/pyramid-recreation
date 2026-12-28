import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

// 4-node horizontal S-curve path across a 1200x110 viewBox
// Nodes sit at x = 150 (12.5%), 450 (37.5%), 750 (62.5%), 1050 (87.5%)
const S_CURVE_PATH =
  'M 60 76 C 120 76, 120 76, 150 76 C 250 76, 350 28, 450 28 C 550 28, 650 76, 750 76 C 850 76, 950 28, 1050 28 C 1095 28, 1125 28, 1140 28';

const NODE_COORDS = [
  { x: 150, y: 76 },
  { x: 450, y: 28 },
  { x: 750, y: 76 },
  { x: 1050, y: 28 },
];

/**
 * Horizontal S-Curve Milestone Timeline (Desktop >= 1024px)
 * with clean Vertical Timeline fallback on mobile/tablet.
 * Follows Heading-First Visual Hierarchy and supports keyboard + reduced motion.
 */
export function MilestoneTimeline({ milestones = [] }) {
  const sectionRef = useRef(null);
  const progressPathRef = useRef(null);
  const travellerRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const path = progressPathRef.current;
    const traveller = travellerRef.current;
    const container = sectionRef.current;
    if (!path || !container) return;

    const totalLen = path.getTotalLength();
    path.style.strokeDasharray = `${totalLen}`;

    if (prefersReducedMotion()) {
      path.style.strokeDashoffset = '0';
      if (traveller) traveller.style.opacity = '0';
      return;
    }

    path.style.strokeDashoffset = `${totalLen}`;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 78%',
          once: true,
        },
      });

      // Draw the S-curve + move a glowing gold particle along the exact SVG path
      const runner = { d: 0 };
      tl.to(
        path,
        {
          strokeDashoffset: 0,
          duration: 1.5,
          ease: 'power3.out',
        },
        0
      ).to(
        runner,
        {
          d: totalLen,
          duration: 1.5,
          ease: 'power3.out',
          onUpdate: () => {
            if (!traveller) return;
            const pt = path.getPointAtLength(runner.d);
            traveller.setAttribute('cx', pt.x);
            traveller.setAttribute('cy', pt.y);
          },
        },
        0
      );

      tl.from(
        '.s-timeline-node',
        {
          scale: 0,
          opacity: 0,
          duration: 0.45,
          stagger: 0.28,
          ease: 'back.out(2)',
          transformOrigin: 'center center',
        },
        0.15
      );

      gsap.from('.s-timeline-card', {
        y: 34,
        rotateX: 8,
        opacity: 0,
        duration: 0.72,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: container,
          start: 'top 74%',
          once: true,
        },
      });
    }, container);

    return () => ctx.revert();
  }, []);

  const handleKeyDown = (e, idx) => {
    if (!milestones.length) return;
    let next = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      next = (idx + 1) % milestones.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      next = (idx - 1 + milestones.length) % milestones.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      next = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      next = milestones.length - 1;
    } else {
      return;
    }
    setActiveIdx(next);
    const cards = sectionRef.current?.querySelectorAll('.s-timeline-card');
    cards?.[next]?.focus();
  };

  return (
    <div ref={sectionRef} className="s-timeline">
      {/* Desktop Horizontal S-Curve SVG Track */}
      <div className="s-timeline-curve-wrap" aria-hidden="true">
        <svg
          viewBox="0 0 1200 110"
          preserveAspectRatio="none"
          className="s-timeline-svg"
        >
          {/* Base muted dashed S-curve */}
          <path
            d={S_CURVE_PATH}
            fill="none"
            stroke="rgba(237, 241, 249, 0.2)"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          {/* Animated gold S-curve */}
          <path
            ref={progressPathRef}
            d={S_CURVE_PATH}
            fill="none"
            stroke="var(--apex)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Milestone Anchor Nodes on the Curve */}
          {NODE_COORDS.map((pt, i) => {
            const isActive = i === activeIdx;
            return (
              <g
                key={i}
                className="s-timeline-node"
                transform={`translate(${pt.x}, ${pt.y})`}
              >
                <circle
                  r={isActive ? 15 : 9}
                  fill={isActive ? 'rgba(172, 203, 255, 0.22)' : 'transparent'}
                  className="s-timeline-halo"
                />
                <circle
                  r={isActive ? 7 : 5}
                  fill={isActive ? 'var(--apex)' : 'var(--navy)'}
                  stroke="var(--apex)"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}
          {/* Leading glowing dot travelling along the S-curve */}
          <circle
            ref={travellerRef}
            cx="60"
            cy="76"
            r="5"
            fill="#A7E3BE"
            className="s-timeline-traveller"
          />
        </svg>
      </div>

      {/* Milestone Cards (Heading-First Visual Hierarchy) */}
      <div className="s-timeline-grid" role="list">
        {milestones.map((m, idx) => {
          const isActive = idx === activeIdx;
          const isUpper = idx % 2 === 1;
          return (
            <button
              key={m.step}
              type="button"
              role="listitem"
              aria-current={isActive ? 'step' : undefined}
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => setActiveIdx(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`s-timeline-card ${isUpper ? 'is-upper' : 'is-lower'} ${
                isActive ? 'is-active' : ''
              }`}
            >
              <span className="s-timeline-mobile-dot" aria-hidden="true" />
              <h3 className="s-timeline-title">{m.title}</h3>
              <span className="s-timeline-step">Stage {m.step}</span>
              <p className="s-timeline-detail">{m.detail}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
