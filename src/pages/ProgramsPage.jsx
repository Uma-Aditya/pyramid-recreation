import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { METHOD_PHASES, SYLLABUS_TRACKS } from '../data/pyramidData';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

gsap.registerPlugin(ScrollTrigger);

export function ProgramsPage() {
  useDocumentMeta(
    'Programs & 240-Hour Method | Pyramid Innovations',
    'Five structured stages from Employability Reset to Offer Conversion, plus Product-Based, Service-Based, and Elite Batch syllabuses.'
  );

  const rootRef = useRef(null);
  const rulerRef = useRef(null);
  const [activePhase, setActivePhase] = useState(0);
  const [activeTrackId, setActiveTrackId] = useState(SYLLABUS_TRACKS[0].id);
  const [openModule, setOpenModule] = useState(SYLLABUS_TRACKS[0].modules[0].name);

  const currentTrack =
    SYLLABUS_TRACKS.find((t) => t.id === activeTrackId) || SYLLABUS_TRACKS[0];

  useEffect(() => {
    if (prefersReducedMotion() || !rulerRef.current || !rootRef.current) return;

    const cleanupSections = initSectionAnimations(rootRef.current);
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({
          trigger: rulerRef.current,
          start: 'top top',
          end: '+=1200',
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              METHOD_PHASES.length - 1,
              Math.floor(self.progress * METHOD_PHASES.length)
            );
            setActivePhase(idx);
          },
        });
        requestAnimationFrame(() => ScrollTrigger.refresh());
      });
    }, rulerRef);

    return () => {
      cleanupSections();
      mm.revert();
      ctx.revert();
    };
  }, []);

  const handleTrackSwitch = (track) => {
    setActiveTrackId(track.id);
    setOpenModule(track.modules[0].name);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const toggleModule = (name) => {
    setOpenModule((prev) => (prev === name ? null : name));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <div ref={rootRef}>
      {/* Opening */}
      <section className="sub-hero pyr-light">
        <div className="pyr-shell pyr-grid">
          <h1 className="pyr-display sub-hero-title" data-anim="lead">
            From potential to placement.
          </h1>
          <p className="sub-hero-lead" data-anim="lead">
            The 240-Hour Method moves cohorts through five structured phases—combining 60%
            hands-on practice across 9 branch-specific tracks with live recruiter readiness.
          </p>
        </div>
      </section>

      {/* 0–240h Hour Ruler */}
      <section ref={rulerRef} className="ruler-section">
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
      <section className="pyr-section pyr-light">
        <div className="pyr-shell">
          <h2 style={{ marginBottom: '2rem' }} data-anim="lead">
            Curriculum by track.
          </h2>

          <div className="syllabus-tabs" role="tablist" aria-label="Syllabus Tracks">
            {SYLLABUS_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={activeTrackId === track.id}
                onClick={() => handleTrackSwitch(track)}
                className={`syllabus-tab ${activeTrackId === track.id ? 'is-active' : ''}`}
              >
                {track.label}
              </button>
            ))}
          </div>

          <p className="syllabus-purpose">{currentTrack.purpose}</p>

          <div className="syllabus-table" data-anim="group">
            {currentTrack.modules.map((mod) => {
              const isOpen = openModule === mod.name;
              return (
                <div
                  key={mod.name}
                  data-anim="item"
                  className={`syllabus-row ${isOpen ? 'is-open' : ''}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleModule(mod.name)}
                    className="syllabus-row-btn"
                  >
                    <span className="syllabus-mod-name">{mod.name}</span>
                    <span className="syllabus-mod-hrs">{mod.hours} hrs</span>
                    <span className="syllabus-mod-after">{mod.after}</span>
                  </button>
                  <div className="syllabus-row-detail" aria-hidden={!isOpen}>
                    <div className="syllabus-row-fold">
                      <p className="syllabus-row-topics">
                        <strong>Topics covered:</strong> {mod.topics}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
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
            <Link to="/contact" className="pyr-btn pyr-btn-primary">
              Book an institutional audit
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
