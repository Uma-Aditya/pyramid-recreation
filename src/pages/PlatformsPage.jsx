import React, { useEffect, useRef, useState } from 'react';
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

export function PlatformsPage() {
  useDocumentMeta(
    'EdTech Platforms | Pyramid Innovations',
    'Five connected platforms by GrayMatter Technologies: CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee.'
  );

  const [activePlatform, setActivePlatform] = useState(0);
  const selected = PLATFORMS[activePlatform];

  const platformDetailsRef = useRef(null);

  useEffect(() => {
    const cells = Array.from(platformDetailsRef.current?.querySelectorAll('.srg-cell') ?? []);
    if (!cells.length) return;

    const reduced = prefersReducedMotion();

    const applyProgress = (cell, p) => {
      const outer = cell.querySelector('[data-srg-outer]');
      const inner = cell.querySelector('[data-srg-inner]');
      const details = cell.querySelector('[data-srg-caption]');
      const origin = cell.dataset.previewSide + ' top';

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

    const state = cells.map(() => ({ current: 0, target: 0 }));

    const computeTargets = () => {
      const vh = window.innerHeight || 900;
      const startY = vh * 1.1;
      const endY = vh * 0.25;

      cells.forEach((cell, idx) => {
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
      <header className="pyr-shell platform-intro">
        <div className="platform-intro-copy">
          <h1>Five connected <em>platforms.</em></h1>
          <p className="platform-lead">
            One technology stack for admissions, learning, skills, communication, and placements.
          </p>
          <a className="pyr-btn pyr-btn-primary" href="#platform-explorer">
            Explore the platforms{' '}<span aria-hidden="true">&darr;</span>
          </a>
        </div>

        <section id="platform-explorer" className="platform-console" aria-label="Platform explorer">
          <div className="platform-tree">
            <div className="platform-tree-root">
              <span className="platform-tree-mark" aria-hidden="true" />
              <span>EdTech<br />ecosystem</span>
            </div>
            <ul className="platform-tree-branches" aria-label="Platforms in the ecosystem">
              {PLATFORMS.map(({ id, name }, index) => (
                <li key={id} className={activePlatform === index ? 'is-active' : undefined}>
                  <button
                    type="button"
                    aria-pressed={activePlatform === index}
                    aria-controls="platform-readout"
                    onClick={() => setActivePlatform(index)}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div id="platform-readout" className="platform-readout">
            <div aria-live="polite" aria-atomic="true">
              <h2>{selected.name}</h2>
              <p className="platform-kicker">{selected.category}</p>
              <p>{selected.summary}</p>
            </div>
            <a className="platform-readout-link" href={`#${selected.id}`} aria-label={`View ${selected.name} details`}>
              Details{' '}<span aria-hidden="true">&darr;</span>
            </a>
          </div>
        </section>
      </header>

      <section ref={platformDetailsRef} className="srg-grid" aria-label="EdTech Platforms Showcase">
        {PLATFORMS.map((platform, idx) => {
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
              data-preview-side={idx % 2 === 0 ? 'left' : 'right'}
              style={{
                '--srg-col': '1 / -1',
                '--srg-row': idx + 1,
              }}
              className="srg-cell"
            >
              <div className="srg-split">
                {/* Website Preview Cover (no 3-dot browser bar, no dark overlay hiding the UI) */}
                <div className="srg-cover-col">
                  <div data-srg-outer className="srg-outer">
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
                        src={platform.preview || platform.image}
                        alt={`${platform.name} website preview`}
                        width="1440"
                        height="900"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        data-srg-inner className="srg-preview-img"
                      />
                    </CardWrap>
                  </div>
                </div>

                {/* Compact Platform Details Beside the Cover (Heading-First Hierarchy + BlurHighlight) */}
                <div data-srg-caption className="srg-details">
                  <h2 className="srg-details-title">
                    <span className="srg-details-title-accent">{platform.name}</span>
                  </h2>
                  <p className="srg-details-sub">{platform.forWho}</p>
                  <span className="srg-details-kicker">
                    <span className="srg-details-idx">
                      {String(idx + 1).padStart(2, '0')} / 0{PLATFORMS.length}
                    </span>
                    <span className="srg-details-cat">{platform.category}</span>
                  </span>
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
