import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PLATFORMS } from '../data/pyramidData';
import { BlurHighlight } from '../components/reactbits/BlurHighlight';
import { prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const PLATFORM_HIGHLIGHTS = {
  campusezee: ['fragmented', 'admissions', 'placement'],
  edvanta: ['digital learning', 'continuous assessment'],
  competenzee: ['skill gaps', 'recruitment drives'],
  fluenzee: ['spoken clarity', 'confidence', 'structured expression'],
  placeeazee: ['assessment patterns', 'product and enterprise recruiters'],
};

const PLATFORM_TONES = {
  campusezee: 'sage',
  edvanta: 'gold',
  competenzee: 'sage',
  fluenzee: 'gold',
  placeeazee: 'terracotta',
};

// Full-width 8-column editorial rows (one platform per viewport, alternating origin)
const GRID_SLOTS = [
  { col: '1 / span 8', row: 1, origin: '0% 0%', initialRevealed: true, accent: '#244231' },
  { col: '1 / span 8', row: 2, origin: '100% 0%', initialRevealed: false, accent: '#355c47' },
  { col: '1 / span 8', row: 3, origin: '0% 0%', initialRevealed: false, accent: '#1d3528' },
  { col: '1 / span 8', row: 4, origin: '100% 0%', initialRevealed: false, accent: '#44795b' },
  { col: '1 / span 8', row: 5, origin: '0% 0%', initialRevealed: false, accent: '#17201b' },
];

export function PlatformsPage() {
  useDocumentMeta(
    'EdTech Platforms | Pyramid Innovations',
    'Five connected platforms by GrayMatter Technologies: CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee.'
  );

  const cellRefs = useRef([]);

  useEffect(() => {
    const cells = cellRefs.current.filter(Boolean);
    if (!cells.length) return;

    const reduced = prefersReducedMotion();

    const applyProgress = (cell, p) => {
      const outer = cell.querySelector('[data-srg-outer]');
      const inner = cell.querySelector('[data-srg-inner]');
      const details = cell.querySelector('[data-srg-caption]');
      const origin = cell.dataset.origin || '0% 0%';

      if (outer) {
        outer.style.transformOrigin = origin;
        outer.style.transform = `scale(${p.toFixed(4)})`;
        outer.style.opacity = Math.min(1, p * 1.15).toFixed(4);
      }
      if (inner) {
        const inv = 4 - 3 * p;
        inner.style.transformOrigin = origin;
        inner.style.transform = `scale(${inv.toFixed(4)})`;
      }
      if (details) {
        details.style.transformOrigin = origin;
        details.style.transform = `scale(${p.toFixed(4)})`;
        details.style.opacity = Math.min(1, p * 1.15).toFixed(4);
      }
    };

    if (reduced) {
      cells.forEach((cell) => applyProgress(cell, 1));
      return;
    }

    const state = cells.map((_, idx) => {
      const initial = GRID_SLOTS[idx]?.initialRevealed ? 1 : 0;
      return { current: initial, target: initial };
    });

    const computeTargets = () => {
      const vh = window.innerHeight || 900;
      const startY = vh * 0.92;
      const endY = vh * 0.25;

      cells.forEach((cell, idx) => {
        if (GRID_SLOTS[idx]?.initialRevealed) {
          state[idx].target = 1;
          return;
        }
        const rect = cell.getBoundingClientRect();
        const raw = (startY - rect.top) / (startY - endY);
        state[idx].target = Math.max(0, Math.min(1, raw));
      });
    };

    let rafId = null;
    const tick = () => {
      computeTargets();
      let moving = false;

      cells.forEach((cell, idx) => {
        const s = state[idx];
        const diff = s.target - s.current;
        if (Math.abs(diff) > 0.0008) {
          s.current += diff * 0.16;
          moving = true;
        } else {
          s.current = s.target;
        }
        applyProgress(cell, s.current);
      });

      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    computeTargets();
    cells.forEach((cell, idx) => {
      state[idx].current = state[idx].target;
      applyProgress(cell, state[idx].current);
    });

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
    };
  }, []);

  return (
    <div className="srg-page">
      {/* 8-Column Architectural Hairline Grid Overlay */}
      <div className="srg-guides" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="srg-guide-col" />
        ))}
      </div>

      {/* Full-Viewport Heading-First Hero + Interactive 5-Platform Architecture Strip */}
      <header className="srg-page-head">
        <div className="srg-page-head-inner">
          <span className="pyr-eyebrow srg-eyebrow">Connected EdTech Ecosystem</span>
          <h1 className="pyr-display srg-page-title">Five connected platforms.</h1>
          <p className="srg-page-sub">
            One unified technology stack for admissions, digital learning, skill intelligence,
            spoken fluency, and placement readiness.
          </p>

          <nav className="srg-pipeline" aria-label="Jump to platform">
            {PLATFORMS.map((platform, idx) => (
              <a
                key={platform.id}
                href={`#${platform.id}`}
                className="srg-pipeline-node"
              >
                <span className="srg-pipeline-num">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <strong className="srg-pipeline-name">{platform.name}</strong>
                <span className="srg-pipeline-cat">{platform.category}</span>
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Scroll Reveal Grid */}
      <section className="srg-grid" aria-label="EdTech Platforms Showcase">
        {PLATFORMS.map((platform, idx) => {
          const slot = GRID_SLOTS[idx] || GRID_SLOTS[0];
          const domainLabel = platform.href
            ? platform.href.replace(/^https?:\/\//, '').replace(/\/$/, '')
            : 'Internal Campus Suite';
          const CardWrap = platform.href ? 'a' : Link;
          const wrapProps = platform.href
            ? { href: platform.href, target: '_blank', rel: 'noopener noreferrer' }
            : { to: '/contact' };

          return (
            <article
              key={platform.id}
              id={platform.id}
              ref={(el) => {
                cellRefs.current[idx] = el;
              }}
              data-origin={slot.origin}
              style={{
                '--srg-col': slot.col,
                '--srg-row': slot.row,
                '--srg-accent': slot.accent,
              }}
              className="srg-cell"
            >
              <div className="srg-split">
                {/* Website Preview Cover (no 3-dot browser bar, no dark overlay hiding the UI) */}
                <div className="srg-cover-col">
                  <div
                    data-srg-outer
                    className="srg-outer"
                    style={{ transformOrigin: slot.origin }}
                  >
                    <CardWrap
                      {...wrapProps}
                      aria-label={
                        platform.href
                          ? `Open ${platform.name} (${domainLabel})`
                          : `Request access to ${platform.name}`
                      }
                      className="srg-inner srg-preview-card"
                    >
                      <img
                        data-srg-inner
                        src={platform.preview || platform.image}
                        alt={`${platform.name} website preview`}
                        width="1440"
                        height="900"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className="srg-preview-img"
                        style={{ transformOrigin: slot.origin }}
                      />
                    </CardWrap>
                  </div>
                </div>

                {/* Compact Platform Details Beside the Cover (Heading-First Hierarchy + BlurHighlight) */}
                <div data-srg-caption className="srg-details">
                  <span className="srg-details-kicker">
                    <span className="srg-details-idx">
                      {String(idx + 1).padStart(2, '0')} / 0{PLATFORMS.length}
                    </span>
                    <span className="srg-details-cat">{platform.category}</span>
                  </span>
                  <h2 className="srg-details-title">
                    <span className="srg-details-title-accent">{platform.name}</span>
                  </h2>
                  <p className="srg-details-sub">{platform.forWho}</p>
                  <BlurHighlight
                    text={platform.problem}
                    highlights={PLATFORM_HIGHLIGHTS[platform.id] || []}
                    tone={PLATFORM_TONES[platform.id] || 'gold'}
                    className="srg-details-problem"
                  />

                  <ul className="srg-details-caps" role="list">
                    {platform.capabilities.map((cap) => (
                      <li key={cap}>{cap}</li>
                    ))}
                  </ul>

                  <div className="srg-details-actions">
                    {platform.href && (
                      <a
                        href={platform.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="srg-link-primary"
                      >
                        Visit {platform.name} ↗
                      </a>
                    )}
                    <Link to="/contact" className="srg-link-secondary">
                      Book audit
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
