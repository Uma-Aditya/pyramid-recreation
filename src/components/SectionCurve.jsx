import React from 'react';

const bell = 'M0 118 C350 118 460 2 720 2 S1090 118 1440 118';

export function SectionCurve({ fill, footer = false, bellShape = true }) {
  const edge = bellShape ? bell : 'M0 120 Q720 -120 1440 120';
  return (
    <svg
      className={footer ? 'pyr-footer-arch-svg' : 'section-curve'}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={edge + ' V120 H0 Z'} fill={fill} />
      {!footer && (
        <path d={edge} fill="none" stroke="var(--hairline-light)" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}
