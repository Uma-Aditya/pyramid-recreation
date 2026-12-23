import React, { useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * ElasticGallery (Master Prompt 4.15):
 * Horizontal elastic accordion on desktop (>= 768px) showing all platforms at once,
 * and a clean vertical tap-to-expand accordion on mobile (< 768px).
 * Supports keyboard navigation (ArrowLeft/ArrowRight/Home/End) and prefers-reduced-motion.
 */
export function ElasticGallery({
  items = [],
  defaultActiveIndex = 0,
  allowHoverPreview = true,
  className = '',
}) {
  const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);

  const handleKeyDown = (e, idx) => {
    if (!items.length) return;
    let next = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      next = (idx + 1) % items.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      next = (idx - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      next = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      next = items.length - 1;
    } else {
      return;
    }
    setActiveIndex(next);
    const container = e.currentTarget.closest('.elastic-gallery');
    const buttons = container?.querySelectorAll('.elastic-card-trigger');
    buttons?.[next]?.focus();
  };

  return (
    <div
      className={`elastic-gallery ${className}`.trim()}
      role="region"
      aria-label="Connected EdTech Platforms Interactive Gallery"
    >
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        const num = String(idx + 1).padStart(2, '0');

        return (
          <article
            key={item.id}
            id={item.id}
            className={`elastic-card ${isActive ? 'is-active' : ''}`}
            onMouseEnter={() => {
              if (
                allowHoverPreview &&
                window.matchMedia('(hover: hover) and (pointer: fine)').matches
              ) {
                setActiveIndex(idx);
              }
            }}
          >
            <img
              src={item.image}
              alt={`${item.name} — ${item.category}`}
              width="1200"
              height="750"
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="elastic-card-bg"
            />
            <div className="elastic-card-scrim" aria-hidden="true" />

            <button
              type="button"
              aria-expanded={isActive}
              aria-controls={`elastic-panel-${item.id}`}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="elastic-card-trigger"
            >
              <span className="elastic-card-index">{num}</span>
              <span className="elastic-card-collapsed-title">{item.name}</span>
            </button>

            <div
              id={`elastic-panel-${item.id}`}
              className="elastic-card-content"
              aria-hidden={!isActive}
            >
              <span className="elastic-card-chip">{item.category}</span>
              <h2 className="elastic-card-title">{item.name}</h2>
              <p className="elastic-card-summary">{item.summary}</p>
              <ul className="elastic-card-caps" role="list">
                {item.capabilities.slice(0, 2).map((cap) => (
                  <li key={cap}>{cap}</li>
                ))}
              </ul>
              <div className="elastic-card-actions">
                <Link
                  to="/contact"
                  tabIndex={isActive ? 0 : -1}
                  className="pyr-btn pyr-btn-apex"
                >
                  Book an audit
                </Link>
                {item.href && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    className="pyr-btn pyr-btn-outline-light"
                  >
                    Visit {item.name}
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
