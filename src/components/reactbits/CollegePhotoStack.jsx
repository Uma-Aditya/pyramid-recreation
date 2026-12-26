import React, { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

const LAYER_TRANSFORMS = [
  // Front card (top of stack)
  {
    rest: 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)',
    hover: 'translate3d(0px, -8px, 0px) rotate(-1deg) scale(1.015)',
    zIndex: 3,
    opacity: 1,
  },
  // Middle card
  {
    rest: 'translate3d(-16px, 10px, 0px) rotate(-4deg) scale(0.95)',
    hover: 'translate3d(-34px, 6px, 0px) rotate(-7deg) scale(0.96)',
    zIndex: 2,
    opacity: 0.94,
  },
  // Back card
  {
    rest: 'translate3d(18px, 16px, 0px) rotate(4.5deg) scale(0.90)',
    hover: 'translate3d(34px, 12px, 0px) rotate(8deg) scale(0.92)',
    zIndex: 1,
    opacity: 0.88,
  },
];

/**
 * Synchronized 3-photograph layered stack for the selected college.
 * Each college owns an independent 3-photo array; clicking cycles the top photo,
 * hovering fans the stack subtly, and switching colleges animates cleanly.
 */
export function CollegePhotoStack({ college, institution }) {
  const reduced = prefersReducedMotion();
  const [topIndex, setTopIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [renderedCollege, setRenderedCollege] = useState(college);
  const [renderedInst, setRenderedInst] = useState(institution);

  useEffect(() => {
    if (college.short === renderedCollege.short) return undefined;
    if (reduced) {
      setRenderedCollege(college);
      setRenderedInst(institution);
      setTopIndex(0);
      return undefined;
    }

    setIsTransitioning(true);
    const id = setTimeout(() => {
      setRenderedCollege(college);
      setRenderedInst(institution);
      setTopIndex(0);
      setIsTransitioning(false);
    }, 190);

    return () => clearTimeout(id);
  }, [college, institution, reduced, renderedCollege.short]);

  const photos = renderedCollege.photos || [];

  const handleCyclePhoto = () => {
    if (!photos.length) return;
    setTopIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <div
      className={`college-photo-stack-wrap ${isTransitioning ? 'is-switching' : ''}`}
      aria-live="polite"
    >
      <div
        className="college-photo-stack-stage"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          type="button"
          className="college-photo-stack-hit"
          onClick={handleCyclePhoto}
          aria-label={`Cycle ${renderedInst?.name || renderedCollege.short} photographs (${topIndex + 1} of ${photos.length})`}
        >
          {photos.map((photo, idx) => {
            const relPos = (idx - topIndex + photos.length) % photos.length;
            const pose = LAYER_TRANSFORMS[relPos] || LAYER_TRANSFORMS[2];
            const transform = !reduced && isHovered ? pose.hover : pose.rest;

            return (
              <figure
                key={`${renderedCollege.short}-${idx}`}
                className={`college-stack-card ${relPos === 0 ? 'is-front' : ''}`}
                style={{
                  transform,
                  zIndex: pose.zIndex,
                  opacity: pose.opacity,
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="college-stack-img"
                />
                {relPos === 0 && (
                  <figcaption className="college-stack-chip">
                    <span>{photo.label}</span>
                    <span className="college-stack-count">
                      {topIndex + 1} / {photos.length}
                    </span>
                  </figcaption>
                )}
              </figure>
            );
          })}
        </button>
      </div>

      <div className="college-stack-details">
        <div className="college-stack-header">
          {renderedInst?.logo && (
            <span className="testimonials-story-badge">
              <img
                src={renderedInst.logo}
                alt={`${renderedInst.name} logo`}
                className="testimonials-story-logo"
              />
            </span>
          )}
          <div>
            <h3 className="college-stack-name">
              {renderedInst?.name || renderedCollege.short}
            </h3>
            <span className="college-stack-role">{renderedCollege.role}</span>
            <span className="college-stack-kicker">{renderedCollege.metric}</span>
          </div>
        </div>

        <blockquote className="college-stack-quote">
          &ldquo;{renderedCollege.quote}&rdquo;
        </blockquote>

        {renderedInst?.courses && (
          <div className="testimonials-story-pills">
            {renderedInst.courses.map((course) => (
              <span key={course} className="testimonials-voice-tag">
                {course}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
