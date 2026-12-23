import React, { useRef } from 'react';

/**
 * React Bits SpotlightCard component:
 * Tracks pointer coordinates directly via CSS custom properties (no per-frame React re-renders).
 * Enhances hover-capable devices while remaining fully usable on touch and keyboard.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(167, 227, 190, 0.22)',
  as: Tag = 'article',
  ...rest
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--rb-spot-x', `${x}px`);
    el.style.setProperty('--rb-spot-y', `${y}px`);
    el.style.setProperty('--rb-spot-color', spotlightColor);
  };

  return (
    <Tag
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`rb-spotlight-card ${className}`.trim()}
      {...rest}
    >
      <div className="rb-spotlight-glow" aria-hidden="true" />
      <div className="rb-spotlight-body">{children}</div>
    </Tag>
  );
}
