import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FOUNDER_DATA } from '../data/pyramidData';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

gsap.registerPlugin(ScrollTrigger);

export function AboutPage() {
  const rootRef = useRef(null);

  useDocumentMeta(
    'Founder & Story | Pyramid Innovations',
    'Ram S Jeevan, Founder of Pyramid Innovations — 18 years in education, employability, and institutional transformation.'
  );

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const cleanupSections = initSectionAnimations(rootRef.current);
    const ctx = gsap.context(() => {
      gsap.from('.founder-portrait-anim', {
        clipPath: 'inset(10% 0% 10% 0%)',
        scale: 1.06,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,clipPath',
        scrollTrigger: {
          trigger: '.founder-story-grid',
          start: 'top 80%',
          once: true,
        },
      });
    }, rootRef);
    return () => {
      cleanupSections();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* Quote Hero */}
      <section className="sub-hero pyr-light">
        <div className="pyr-shell pyr-grid">
          <h1 className="founder-hero-quote sub-hero-title" data-anim="lead">
            &ldquo;{FOUNDER_DATA.quote}&rdquo;
          </h1>
          <div className="sub-hero-lead" data-anim="lead">
            <strong>{FOUNDER_DATA.name}</strong>
            <div>{FOUNDER_DATA.role}</div>
          </div>
        </div>
      </section>

      {/* Portrait & Story */}
      <section className="pyr-section pyr-light">
        <div className="pyr-shell pyr-grid founder-story-grid">
          <div className="founder-photo-col">
            <img
              src="/images/placement-mentorship.jpg"
              alt="Ram S Jeevan mentoring engineering graduates"
              width="600"
              height="750"
              fetchPriority="high"
              className="home-founder-portrait founder-portrait-anim"
            />
          </div>
          <div className="founder-text-col" data-anim="group">
            <h2 data-anim="item">Why Pyramid was built.</h2>
            {FOUNDER_DATA.story.map((para) => (
              <p key={para} data-anim="item">
                {para}
              </p>
            ))}
            <div style={{ marginTop: '1rem' }}>
              <Link to="/contact" className="pyr-btn pyr-btn-primary">
                Book an institutional audit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stepped Company Milestones */}
      <section className="pyr-section pyr-dark">
        <div className="pyr-shell">
          <h2 style={{ marginBottom: '2.5rem' }} data-anim="lead">
            Institutional milestones.
          </h2>
          <div className="founder-milestones" data-anim="group">
            {FOUNDER_DATA.milestones.map((m, idx) => (
              <article key={m.step} data-step={idx + 1} data-anim="item" className="milestone-step">
                <div className="milestone-step-num">{m.step}</div>
                <h3 style={{ marginBottom: '0.5rem' }}>{m.title}</h3>
                <p style={{ color: 'rgba(233, 231, 220, 0.85)' }}>{m.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
