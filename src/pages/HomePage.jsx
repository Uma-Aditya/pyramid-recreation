import { RowControls, useLoopItems } from '../components/RowControls';
import { WhatWeOffer } from '../components/WhatWeOffer';
import { HomeCourses } from '../components/HomeCourses';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SectionCurve } from '../components/SectionCurve';
import { Services } from '../components/Services';
import { TrainingPyramid } from '../components/TrainingPyramid';
import {
  FOUNDER_DATA,
  PARTNER_INSTITUTIONS,
  PROOF_OUTCOMES,
  RECRUITER_PARTNERS,
} from '../data/pyramidData';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

function ActionLink({ variant, to, children }) {
  return (
    <Link to={to} className={`pyr-btn pyr-btn-${variant} audit-link`}>
      {children}
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor"
        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10h14m-6-6 6 6-6 6" />
      </svg>
    </Link>
  );
}

export function HomePage({ introPhase = 'done' }) {

  const rootRef = useRef(null);
  const heroRevealRanRef = useRef(false);
  const heroRevealCtxRef = useRef(null);
  const collegeViewportRef = useRef(null);
  const recruiterRef = useRef(null);
  const colleges = useLoopItems(collegeViewportRef);
  const companies = useLoopItems(recruiterRef);
  const [selectedPartner, setSelectedPartner] = useState(null);

  // Play hero headline reveal ONCE when the preloader iris begins opening.
  // Never re-runs when introPhase transitions from 'revealing' -> 'done',
  // or when navigating back to '/' after the intro has already finished.
  useEffect(() => {
    if (introPhase !== 'revealing' || heroRevealRanRef.current || prefersReducedMotion()) {
      return;
    }
    heroRevealRanRef.current = true;

    heroRevealCtxRef.current = gsap.context(() => {
      gsap.fromTo(
        '.hero-line-inner',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.08,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        }
      );

      gsap.fromTo(
        '.home-hero-item',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          delay: 0.18,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, rootRef);
  }, [introPhase]);

  useEffect(() => {
    return () => {
      if (heroRevealCtxRef.current) {
        heroRevealCtxRef.current.revert();
        heroRevealCtxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!selectedPartner) return;
    const close = event => {
      if (event.key === 'Escape') setSelectedPartner(null);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [selectedPartner]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    return initSectionAnimations(rootRef.current);
  }, []);

  return (
    <div ref={rootRef} className="home-page">
      <section className={`home-hero pyr-light ${introPhase === 'playing' ? 'is-hero-waiting' : ''}`}>
        <div className="pyr-shell pyr-grid home-hero-shell">
          <div className="home-hero-left">
            <h1 className="pyr-display home-hero-title">
              <span className="hero-line-mask">
                <span className="hero-line-inner">Campuses that </span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line-inner">build <em>careers.</em></span>
              </span>
            </h1>

            <p className="home-hero-promise home-hero-item">
              We help colleges prepare engineering students for campus hiring with <strong>240 hours</strong> of coding labs, projects and mock interviews.
            </p>

            <div className="home-hero-actions home-hero-item">
              <div className="pyr-btn-group">
                <ActionLink variant="primary" to="/contact">Request an audit</ActionLink>
                <a id="free-resources" className="pyr-text-action sample-trigger" href="/pyramid-training-sample.pdf"
                  target="_blank" rel="noopener" aria-label="Try sample (PDF, opens in a new tab)">
                  Try sample
                </a>
              </div>
              <p className="audit-summary">Get a placement review by department and a training plan for your next cohort.</p>
            </div>
          </div>

          <div className="home-hero-pyramid">
            <TrainingPyramid />
          </div>
        </div>
      </section>

      <Services />
      <HomeCourses />
      <WhatWeOffer />

      <section className="home-proof" aria-labelledby="home-proof-title">
        <SectionCurve fill="var(--pine-deep)" />
        <div className="pyr-shell">
          <div className="home-section-heading">
            <h2 id="home-proof-title">Training and placement outcomes</h2>
            <ActionLink variant="cream" to="/testimonials">See testimonials</ActionLink>
          </div>
          <dl className="home-proof-metrics">
            {PROOF_OUTCOMES.map(({ figure, label }) => (
              <div key={label} className="home-proof-metric">
                <dt className="proof-label">{label}</dt>
                <dd>
                  <span className="proof-rule" aria-hidden="true" />
                  <span className="proof-value">{figure.slice(0, -1)}<span>+</span></span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pyr-section pyr-light home-partners">
        <div className="pyr-shell home-section-heading">
          <div className="home-partners-head">
            <h2>Colleges we work with</h2>
            <p className="home-partners-lead">
              Choose a college to see its training programmes and placement activities.
            </p>
          </div>
          <ActionLink variant="cream" to="/testimonials#institutions">View all colleges</ActionLink>
        </div>

        <div className="pyr-shell home-marquee-wrap">
          <div className="partner-row-heading">
            <h3>Partner colleges</h3>
            <RowControls row={collegeViewportRef} label="college" ready={colleges.ready}
              suspended={Boolean(selectedPartner)} onMove={() => setSelectedPartner(null)} />
          </div>
          <div ref={collegeViewportRef} className="home-marquee-viewport home-college-scrollbar">
            {colleges.render(PARTNER_INSTITUTIONS, (inst, copy) => {
              const active = selectedPartner === inst;
              return (
                <button
                  key={copy + inst.short}
                  aria-hidden={copy !== 0}
                  tabIndex={copy ? -1 : undefined}
                  type="button"
                  className={active ? 'home-partner-tile is-active' : 'home-partner-tile'}
                  aria-expanded={active}
                  onClick={() => setSelectedPartner(active ? null : inst)}
                >
                  <span
                    className={`home-partner-logo ${inst.logo ? 'has-image' : ''}`}
                    aria-hidden={inst.logo ? undefined : 'true'}
                  >
                    {inst.logo ? (
                      <img
                        src={inst.logo}
                        alt={`${inst.name} logo`}
                        className="home-partner-logo-img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      inst.short
                    )}
                  </span>
                  <div className="home-partner-meta">
                    <span className="home-partner-name">{inst.name}</span>
                    <small className="home-partner-city">{inst.city}</small>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPartner && (
            <div className="partner-mobile-panel-wrap">
              <div className="partner-mobile-panel" role="region" aria-label={selectedPartner.name}>
                <button
                  type="button"
                  className="partner-popout-close"
                  aria-label="Close institution details"
                  onClick={() => setSelectedPartner(null)}
                >
                  ×
                </button>
                <div className="partner-popout-head">
                  <span
                    className={`partner-card-logo ${selectedPartner.logo ? 'has-image' : 'is-filled'}`}
                    aria-hidden={selectedPartner.logo ? undefined : 'true'}
                  >
                    {selectedPartner.logo ? (
                      <img
                        src={selectedPartner.logo}
                        alt={`${selectedPartner.name} logo`}
                        className="home-partner-logo-img"
                        decoding="async"
                      />
                    ) : (
                      selectedPartner.short
                    )}
                  </span>
                  <div className="partner-popout-heading">
                    <h3 className="partner-popout-name">{selectedPartner.name}</h3>
                    <span className="partner-card-city">{selectedPartner.city}</span>
                  </div>
                </div>
                <div className="partner-popout-body">
                  <div className="partner-card-block">
                    <span className="partner-card-label">Courses Taught</span>
                    <ul className="partner-card-courses" role="list">
                      {selectedPartner.courses.map((course) => (
                        <li key={course}>{course}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="partner-card-block">
                    <span className="partner-card-label">Partnership Impact</span>
                    <p className="partner-card-desc">{selectedPartner.improvement}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="partner-row-heading">
            <h3>Hiring companies</h3>
            <RowControls row={recruiterRef} label="company" ready={companies.ready} />
          </div>
          <div className="home-marquee-viewport home-marquee-secondary" ref={recruiterRef}>
                {companies.render(RECRUITER_PARTNERS, (recruiter, copy) => (
                  <div key={copy + recruiter.name} aria-hidden={copy !== 0} className="home-recruiter-tile">
                    <span className="home-recruiter-logo">
                      <img
                        src={recruiter.logo}
                        alt={`${recruiter.name} logo`}
                        className="home-recruiter-logo-img"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="home-recruiter-name">{recruiter.name}</span>
                  </div>
                ))}
          </div>
        </div>

        <div className="pyr-shell home-partners-footer">
          <Link to="/testimonials" className="home-partners-testimonials-link">
            <span>Read campus stories</span>
            <span className="home-partners-testimonials-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      <section className="pyr-shell campus-questions" aria-labelledby="campus-questions-title">
        <h2 id="campus-questions-title">Planning campus training</h2>
        <div>
          <details open>
            <summary>What does a placement audit cover?</summary>
            <p>We review placement results by department and recommend a training plan for the next cohort. When you <Link to="/contact">request an audit</Link>, tell us which branches are taking part and when your first hiring drive starts.</p>
          </details>
          <details>
            <summary>How are the 240 hours divided?</summary>
            <p>Students spend 50 hours on aptitude and coding fundamentals, 60 on core subjects and 80 on specialist projects. The final 50 hours cover mock interviews, a capstone project and a hiring drive. <Link to="/programs">Compare the training tracks</Link>.</p>
          </details>
          <details>
            <summary>What will students build?</summary>
            <p>A web development group might build a campus sign-in page and test how it handles an incorrect password. A systems group might design a results portal that stays responsive when an entire class signs in at once.</p>
          </details>
        </div>
      </section>

      <section id="founder" className="pyr-section pyr-light home-founder">
        <div className="pyr-shell founder-note">
          <h2>From our founder</h2>
          <div className="home-founder-by">
            <img
              src={FOUNDER_DATA.portrait}
              alt={FOUNDER_DATA.name}
              width="756"
              height="1448"
              loading="lazy"
              className="home-founder-portrait"
            />
            <div>
              <strong>{FOUNDER_DATA.name}</strong>
              <span>{FOUNDER_DATA.role}</span>
            </div>
          </div>
          <blockquote className="home-founder-quote">
            &ldquo;{FOUNDER_DATA.quote}&rdquo;
          </blockquote>
          <Link to="/founder" className="pyr-text-action">
            Meet our founder
          </Link>
        </div>
      </section>
    </div>
  );
}
