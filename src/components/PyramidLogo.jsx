import React, { forwardRef, useId } from 'react';
import {
  LOGO_VIEWBOX,
  PYRAMID_LETTERS,
  FLOWER_PATHS,
  INNOVATIONS_LETTERS,
  PEN_STROKES,
} from '../data/logoData';

export const PyramidLogo = forwardRef(function PyramidLogo(
  {
    masked = false,
    strokeRefs,
    maskPathRefs,
    flowerRef,
    innovationsRefs,
    penDotRef,
    className,
    style,
  },
  ref
) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-10 -10 1537 580"
      className={className}
      style={style}
      aria-label="Pyramid Innovations"
      role="img"
    >
      {masked && (
        <defs>
          {PYRAMID_LETTERS.map((letter) => {
            const stroke = PEN_STROKES[letter.id];
            return (
              <mask
                key={letter.id}
                id={`${uid}-mask-${letter.id}`}
                maskUnits="userSpaceOnUse"
              >
                <path
                  ref={(el) => {
                    if (maskPathRefs?.current) {
                      maskPathRefs.current[letter.id] = el;
                    }
                  }}
                  d={stroke.d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={stroke.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength="1"
                  strokeDasharray="1 2"
                  strokeDashoffset="1"
                  style={{ visibility: 'hidden' }}
                />
              </mask>
            );
          })}
        </defs>
      )}

      {/* Hidden reference strokes for getTotalLength() / getPointAtLength() */}
      {masked && (
        <g aria-hidden="true" style={{ opacity: 0, pointerEvents: 'none' }}>
          {PYRAMID_LETTERS.map((letter) => {
            const stroke = PEN_STROKES[letter.id];
            return (
              <path
                key={letter.id}
                ref={(el) => {
                  if (strokeRefs?.current) {
                    strokeRefs.current[letter.id] = el;
                  }
                }}
                d={stroke.d}
                fill="none"
              />
            );
          })}
        </g>
      )}

      <g
        fill="var(--royal)"
        stroke="var(--royal)"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {PYRAMID_LETTERS.map((letter) => (
          <g
            key={letter.id}
            mask={masked ? `url(#${uid}-mask-${letter.id})` : undefined}
          >
            {letter.paths.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>
        ))}
      </g>

      <g
        fill="var(--red)"
        stroke="var(--red)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g ref={flowerRef}>
          {FLOWER_PATHS.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
        </g>
        {INNOVATIONS_LETTERS.map((letter, lIdx) => (
          <g
            key={letter.id}
            ref={(el) => {
              if (innovationsRefs?.current) {
                innovationsRefs.current[lIdx] = el;
              }
            }}
          >
            {letter.paths.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>
        ))}
      </g>

      {masked && (
        <circle
          ref={penDotRef}
          cx="0"
          cy="0"
          r="18"
          fill="var(--royal)"
          opacity="0"
          aria-hidden="true"
        />
      )}
    </svg>
  );
});
