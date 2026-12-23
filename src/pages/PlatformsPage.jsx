import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLATFORMS } from '../data/pyramidData';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

gsap.registerPlugin(ScrollTrigger);

export function PlatformsPage() {
  useDocumentMeta(
    'EdTech Platforms | Pyramid Innovations',
    'Five connected platforms by GrayMatter Technologies: CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee.'
  );

  const rootRef = useRef(null);
  const stackRef = useRef(null);
  const panelRefs = useRef([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const cleanupSections = initSectionAnimations(rootRef.current);
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        const panels = panelRefs.current.filter(Boolean);
        panels.forEach((panel, idx) => {
          const isTall = panel.offsetHeight > window.innerHeight - 120;
          if (!isTall) {
            panel.classList.add('is-sticky-eligible');
          }

          if (idx < panels.length - 1) {
            const next = panels[idx + 1];
            gsap.to(panel, {
              scale: 0.94,
              ease: 'none',
              scrollTrigger: {
                trigger: next,
                start: 'top 80%',
                end: 'top 20%',
                scrub: true,
                invalidateOnRefresh: true,
              },
            });
          }
        });
      });
    }, stackRef);

    return () => {
      cleanupSections();
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* Opening */}
      <section className="sub-hero pyr-light">
        <div className="pyr-shell pyr-grid">
          <h1 className="pyr-display sub-hero-title" data-anim="lead">
            Technology for every stage of the education journey.
          </h1>
          <p className="sub-hero-lead" data-anim="lead">
            Five connected platforms powered by GrayMatter Technologies—unifying institutional
            operations, digital learning, skill intelligence, spoken fluency, and placement
            readiness.
          </p>
          <div style={{ gridColumn: '1 / -1' }} className="platforms-jumps" data-anim="group">
            {PLATFORMS.map((p) => (
              <a key={p.id} href={`#${p.id}`} data-anim="item" className="pyr-text-action">
                {p.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Five Sticky Stacking Panels */}
      <section ref={stackRef} className="pyr-section pyr-light">
        <div className="pyr-shell platforms-stack">
          {PLATFORMS.map((platform, idx) => (
            <article
              key={platform.id}
              id={platform.id}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              className="platform-stack-panel"
            >
              <div className="pyr-grid platform-panel-grid">
                <div className="platform-panel-copy">
                  <div className="platform-panel-cat">{platform.category}</div>
                  <h2>{platform.name}</h2>
                  <p className="platform-panel-problem">{platform.problem}</p>
                  <ul className="platform-panel-caps" role="list">
                    {platform.capabilities.map((cap) => (
                      <li key={cap}>{cap}</li>
                    ))}
                  </ul>
                  <div className="pyr-btn-group">
                    <Link to="/contact" className="pyr-btn pyr-btn-apex">
                      Book an institutional audit
                    </Link>
                    {platform.href && (
                      <a
                        href={platform.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pyr-btn pyr-btn-outline-light"
                      >
                        Visit {platform.name}
                      </a>
                    )}
                  </div>
                </div>

                <div className="platform-panel-media">
                  <img
                    src={platform.image}
                    alt={`${platform.name} — ${platform.category}`}
                    width="1200"
                    height="750"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    className="platform-panel-img"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
