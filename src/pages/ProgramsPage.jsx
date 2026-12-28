import { usePhoneLayout } from '../lib/usePhoneLayout';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FlowingMenu from '../components/reactbits/FlowingMenu';
import { METHOD_PHASES, SYLLABUS_TRACKS } from '../data/pyramidData';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const MODULE_IMAGES = [
  '/images/campus-collab.jpg',
  '/images/edtech-platform.jpg',
  '/images/placement-mentorship.jpg',
  '/images/architecture-campus.jpg',
];

gsap.registerPlugin(ScrollTrigger);

export function ProgramsPage() {
  useDocumentMeta(
    'Programs & 240-Hour Method | Pyramid Innovations',
    'Five structured stages from Employability Reset to Offer Conversion, plus Product-Based, Service-Based, and Elite Batch syllabuses.'
  );

  const phone = usePhoneLayout();
  const rootRef = useRef(null);
  const rulerRef = useRef(null);
  const curriculumRef = useRef(null);
  const menuWrapRef = useRef(null);
  const { hash } = useLocation();
  const [activePhase, setActivePhase] = useState(0);
  const [activeTrackId, setActiveTrackId] = useState(() => {
    const clean = (hash || '').replace('#', '');
    return SYLLABUS_TRACKS.some((t) => t.id === clean) ? clean : SYLLABUS_TRACKS[0].id;
  });
  const [activeModuleIndex, setActiveModuleIndex] = useState(-1);

  const currentTrack =
    SYLLABUS_TRACKS.find((t) => t.id === activeTrackId) || SYLLABUS_TRACKS[0];

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const cleanupSections = initSectionAnimations(rootRef.current);
    return () => cleanupSections();
  }, []);

  const animateTrackSwap = () => {
    if (prefersReducedMotion() || !menuWrapRef.current) return;
    gsap.fromTo(
      menuWrapRef.current,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
  };

  const scrollToSection = (el) => {
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 96));
    window.scrollTo({
      top,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  // Sync URL hash (#ruler, #product, #service, #elite) -> scroll directly & animate
  useEffect(() => {
    const clean = (hash || '').replace('#', '');
    if (!clean) return undefined;

    if (clean === 'ruler') {
      const timer = window.setTimeout(() => {
        scrollToSection(rulerRef.current);
        if (!prefersReducedMotion() && rulerRef.current) {
          gsap.fromTo(
            rulerRef.current.querySelectorAll('.ruler-phase'),
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }, 180);
      return () => window.clearTimeout(timer);
    }

    const matched = SYLLABUS_TRACKS.find((t) => t.id === clean);
    if (!matched) return undefined;

    setActiveTrackId(matched.id);
    setActiveModuleIndex(-1);

    const timer = window.setTimeout(() => {
      scrollToSection(curriculumRef.current);
      animateTrackSwap();
      ScrollTrigger.refresh();
    }, 180);

    return () => window.clearTimeout(timer);
  }, [hash]);

  const handleTrackSwitch = (track) => {
    if (track.id === activeTrackId) return;
    setActiveTrackId(track.id);
    setActiveModuleIndex(-1);
    animateTrackSwap();
    if (phone) scrollToSection(curriculumRef.current);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const flowingItems = currentTrack.modules.map((mod, idx) => ({
    text: mod.name,
    meta: `${mod.hours} hrs`,
    marquee: `${mod.name} · ${mod.hours} hrs`,
    description: mod.after,
    topics: mod.topics,
    image: MODULE_IMAGES[idx % MODULE_IMAGES.length],
  }));

  return (
    <div ref={rootRef}>
      {/* Opening */}
      <section className="sub-hero pyr-light">
        <div className="pyr-shell pyr-grid">
          <h1 className="pyr-display sub-hero-title" data-anim="lead">
            Campus placement training.
          </h1>
          <p className="sub-hero-lead" data-anim="lead">
            The 240-Hour Method moves cohorts through five structured phases—combining 60%
            hands-on practice across 9 branch-specific tracks with live recruiter readiness.
          </p>
        </div>
      </section>

      {/* 0–240h Hour Ruler */}
      <section id="ruler" ref={rulerRef} className="ruler-section">
        <div className="pyr-shell">
          <div className="ruler-head">
            <h2>The 240-Hour Ruler</h2>
            <span className="ruler-total">
              {METHOD_PHASES[activePhase].stage} · {METHOD_PHASES[activePhase].name} (
              {METHOD_PHASES[activePhase].hours}h)
            </span>
          </div>

          <div className="ruler-bar-wrap">
            <div className="ruler-track" data-anim="group">
              {METHOD_PHASES.map((phase, idx) => (
                <button
                  key={phase.stage}
                  type="button"
                  data-anim="item"
                  aria-pressed={activePhase === idx}
                  onClick={() => setActivePhase(idx)}
                  style={{ flexGrow: phase.hours, flexBasis: 0, textAlign: 'left', color: 'inherit', fontFamily: 'inherit', cursor: 'pointer' }}
                  className={`ruler-phase ${activePhase === idx ? 'is-active' : ''}`}
                >
                  <span className="ruler-phase-hrs">{phase.hours}h</span>
                  <span className="ruler-phase-name">{phase.name}</span>
                  <span className="ruler-phase-desc">{phase.outcome}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Syllabus Editorial Table */}
      <section id="curriculum" ref={curriculumRef} className="pyr-section pyr-light">
        <span id="product" className="track-anchor" aria-hidden="true" />
        <span id="service" className="track-anchor" aria-hidden="true" />
        <span id="elite" className="track-anchor" aria-hidden="true" />
        <div className="pyr-shell">
          <h2 style={{ marginBottom: '2rem' }} data-anim="lead">
            Curriculum by track.
          </h2>

          <div className="syllabus-tabs" role="tablist" aria-label="Syllabus Tracks">
            {SYLLABUS_TRACKS.map((track) => (
              <button
                key={track.id}
                id={`track-${track.id}`}
                type="button"
                role="tab"
                aria-selected={activeTrackId === track.id}
                onPointerEnter={event => {
                  if (!phone && event.pointerType === 'mouse') handleTrackSwitch(track);
                }}
                onClick={() => handleTrackSwitch(track)}
                className={`syllabus-tab ${activeTrackId === track.id ? 'is-active' : ''}`}
              >
                {phone ? track.label.replace(' Track', '') : track.label}
              </button>
            ))}
          </div>

          <p className="syllabus-purpose">{currentTrack.purpose}</p>

          <div
            ref={menuWrapRef}
            style={{
              position: 'relative',
              border: '1px solid var(--hairline-light)',
              borderRadius: '12px',
              overflow: 'hidden',
            }}
          >
            {phone ? (
              <div className="phone-modules" key={currentTrack.id}>
                {currentTrack.modules.map((mod, idx) => (
                  <details key={mod.name} open={idx === 0}>
                    <summary>
                      <span>{mod.name}</span>
                      <small>{mod.hours} hrs</small>
                    </summary>
                    <p>{mod.after}</p>
                    <p><strong>Topics</strong> {mod.topics}</p>
                  </details>
                ))}
              </div>
            ) : (
              <FlowingMenu
                items={flowingItems}
                speed={55}
                direction="alternate"
                stretch={0.6}
                magnet={0.25}
                followCursor={0.4}
                align="left"
                showIndex
                showArrow
                dimInactive
                key={currentTrack.id}
                intro={false}
                activeIndex={activeModuleIndex}
                onItemClick={(_, idx) => setActiveModuleIndex(prev => prev === idx ? -1 : idx)}
                bgColor="var(--sand)"
                textColor="var(--ink)"
                marqueeBgColor="var(--pine)"
                marqueeTextColor="var(--limestone)"
                borderColor="var(--hairline-light)"
                ariaLabel={`${currentTrack.label} Modules`}
              />
            )}
          </div>

          <div className="syllabus-meta">
            <div>
              <strong>Technology stack:</strong> {currentTrack.stack}
            </div>
            <div>
              <strong>Target recruiters:</strong> {currentTrack.recruiters}
            </div>
          </div>

          <div style={{ marginTop: '3rem' }}>
            <Link to="/contact" className="pyr-btn pyr-btn-primary audit-link">
              Book an institutional audit
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
