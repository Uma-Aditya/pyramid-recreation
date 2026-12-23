import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ColorSweepSection } from '../components/ColorSweepSection';
import { ParticlePyramid } from '../components/ParticlePyramid';
import ScrollStack, { ScrollStackItem } from '../components/reactbits/ScrollStack';
import {
  FOUNDER_DATA,
  OFFERINGS,
  PARTNER_INSTITUTIONS,
  PROOF_OUTCOMES,
  RECRUITER_PARTNERS,
} from '../data/pyramidData';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

gsap.registerPlugin(ScrollTrigger);

export function HomePage({ introActive = false }) {
  useDocumentMeta(
    'Pyramid Innovations | Built Course by Course for Institutional Outcomes',
    'Pyramid Innovations partners with colleges and universities to align admissions, 240-hour training, and five connected EdTech platforms.'
  );

  const rootRef = useRef(null);
  const heroMediaRef = useRef(null);
  const buildRef = useRef(null);
  const buildBlobRef = useRef(null);
  const buildLeftRef = useRef(null);
  const pyramidStageRef = useRef(null);
  const stoneRefs = useRef([]);
  const buildTriggerRef = useRef(null);
  const [activeOffering, setActiveOffering] = useState(0);
  const [partnersPaused, setPartnersPaused] = useState(false);

  // Hero line mask reveal after preloader handoff
  useEffect(() => {
    if (introActive || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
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
          delay: 0.25,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [introActive]);

  // Hero photo inset-to-full-bleed + The Build stepped pyramid scroll
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      if (heroMediaRef.current) {
        gsap.fromTo(
          heroMediaRef.current,
          { clipPath: 'inset(0 5% 0 5%)' },
          {
            clipPath: 'inset(0 0% 0 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: heroMediaRef.current,
              start: 'top 85%',
              end: 'top 25%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      mm.add('(min-width: 1024px)', () => {
        const stones = stoneRefs.current.filter(Boolean);
        if (!buildRef.current || stones.length === 0) return;

        stones.forEach((el, i) => {
          gsap.set(el, { y: i === 0 ? 0 : 20, opacity: i === 0 ? 1 : 0.28 });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: buildRef.current,
            start: 'top top',
            end: `+=${stones.length * 420}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                stones.length - 1,
                Math.floor(self.progress * stones.length)
              );
              setActiveOffering(idx);
            },
          },
        });

        buildTriggerRef.current = tl.scrollTrigger;

        for (let i = 1; i < stones.length; i++) {
          tl.to(
            stones[i],
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power2.out',
            },
            i - 0.6
          );
        }

        // Scroll-driven organic morphing blob behind the Build section
        if (buildBlobRef.current) {
          tl.to(
            buildBlobRef.current,
            {
              xPercent: 18,
              yPercent: -12,
              rotation: 135,
              scale: 1.28,
              borderRadius: '62% 38% 46% 54% / 41% 59% 41% 59%',
              ease: 'none',
              duration: stones.length,
            },
            0
          );
        }

        // Recalculate downstream ScrollTriggers (including ColorSweepSection) after pin spacer is added
        requestAnimationFrame(() => ScrollTrigger.refresh());
      });

      // Scroll-triggered editorial reveals across Home sections
      const cleanupSections = initSectionAnimations(rootRef.current);

      gsap.from('.home-founder-portrait', {
        clipPath: 'inset(12% 0% 12% 0%)',
        scale: 1.06,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,clipPath',
        scrollTrigger: {
          trigger: '.home-founder',
          start: 'top 78%',
          once: true,
        },
      });

      gsap.fromTo(
        '.home-founder-portrait',
        { y: 22 },
        {
          y: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: '.home-founder',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.from('.home-closing-step-1', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.home-closing',
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from('.home-closing-step-2', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        delay: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.home-closing',
          start: 'top 80%',
          once: true,
        },
      });

      return () => cleanupSections();
    }, rootRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Animate Build text + blob state when active offering changes during scroll
  useEffect(() => {
    if (prefersReducedMotion() || !buildLeftRef.current) return;
    gsap.fromTo(
      buildLeftRef.current.querySelectorAll('.build-anim-text'),
      { y: 16, opacity: 0, filter: 'blur(6px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.45,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity,filter',
      }
    );
  }, [activeOffering]);

  const selectStone = (idx) => {
    setActiveOffering(idx);
    const st = buildTriggerRef.current;
    if (st && window.innerWidth >= 1024) {
      const targetY = st.start + ((idx + 0.15) / OFFERINGS.length) * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const handlePyramidPointerMove = (e) => {
    if (prefersReducedMotion() || window.innerWidth < 1024) return;
    const stage = pyramidStageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    stage.style.setProperty('--pyr-rx', `${(9 - ny * 10).toFixed(2)}deg`);
    stage.style.setProperty('--pyr-ry', `${(-10 + nx * 14).toFixed(2)}deg`);
  };

  const handlePyramidPointerLeave = () => {
    const stage = pyramidStageRef.current;
    if (!stage) return;
    stage.style.setProperty('--pyr-rx', '9deg');
    stage.style.setProperty('--pyr-ry', '-10deg');
  };

  const currentOffering = OFFERINGS[activeOffering] || OFFERINGS[0];

  return (
    <div ref={rootRef}>
      {/* A. HERO */}
      <section className="home-hero pyr-light">
        <div className="pyr-shell pyr-grid">
          <h1 className="pyr-display home-hero-title">
            <span className="hero-line-mask">
              <span className="hero-line-inner">Campuses</span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner">that build</span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner">careers.</span>
            </span>
          </h1>

          <div className="home-hero-pyramid home-hero-item">
            <ParticlePyramid />
          </div>

          <div className="home-hero-subrow pyr-grid">
            <p className="home-hero-promise home-hero-item">
              We partner with colleges and universities to align admissions, campus readiness,
              and recruiter outcomes.
            </p>
            <div className="home-hero-actions home-hero-item">
              <div className="pyr-btn-group">
                <Link to="/contact" className="pyr-btn pyr-btn-primary">
                  Book an institutional audit
                </Link>
                <Link to="/programs" className="pyr-text-action">
                  See the programs
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="home-hero-media-wrap">
          <div ref={heroMediaRef} className="home-hero-media">
            <img
              src="/images/architecture-campus.jpg"
              alt="University campus courtyard in warm daylight"
              width="1440"
              height="900"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      {/* B. THE BUILD (Stepped Pyramid Base -> Apex) */}
      <section ref={buildRef} className="home-build">
        <div
          ref={buildBlobRef}
          aria-hidden="true"
          className={`build-morph-blob is-tier-${activeOffering + 1}`}
        />
        <div className="pyr-shell pyr-grid home-build-grid">
          <div ref={buildLeftRef} className="home-build-left">
            <h2 className="build-anim-text">{currentOffering.name}</h2>
            <div className="home-build-step-num build-anim-text" style={{ marginTop: '0.5rem' }}>
              Built course by course · {currentOffering.num} / 0{OFFERINGS.length}
            </div>
            <div className="home-build-copy">
              <div className="home-build-detail build-anim-text">
                <strong>What students get</strong>
                <p>{currentOffering.studentsGet}</p>
              </div>
              <div className="home-build-detail build-anim-text">
                <strong>What the college gets</strong>
                <p>{currentOffering.collegeGets}</p>
              </div>
            </div>
          </div>

          <div
            ref={pyramidStageRef}
            className="home-build-right build-pyramid-stage"
            onPointerMove={handlePyramidPointerMove}
            onPointerLeave={handlePyramidPointerLeave}
          >
            <div className="build-pyramid-stack" role="tablist" aria-label="Pyramid Offerings">
              {OFFERINGS.map((item, idx) => (
                <button
                  key={item.num}
                  ref={(el) => {
                    stoneRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={activeOffering === idx}
                  data-tier={idx + 1}
                  onClick={() => selectStone(idx)}
                  className={`build-stone ${activeOffering === idx ? 'is-active' : ''}`}
                >
                  <span className="build-stone-num">{item.num}</span>
                  <span className="build-stone-label">{item.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* C. OUTCOMES ZOOM (Protected) */}
      <ColorSweepSection />

      {/* D. PROOF — React Bits ScrollStack 3D Cards */}
      <section className="home-proof">
        <div className="pyr-shell pyr-grid">
          <div className="home-proof-head" data-anim="lead">
            <h2>Verified institutional scale.</h2>
            <p className="home-proof-sub">
              Measured across partner campuses, live hiring drives, and hands-on cohorts.
            </p>
          </div>
          <div className="home-proof-deck-wrap">
            <ScrollStack
              useWindowScroll
              smoothScroll={false}
              itemDistance={72}
              itemStackDistance={22}
              stackPosition="16%"
              itemScale={0.04}
              baseScale={0.86}
              dimAmount={0.12}
              tiltAmount={4}
              rotationAmount={1.5}
              holdDistance={120}
            >
              {PROOF_OUTCOMES.map((row, idx) => {
                const themes = [
                  'is-theme-pine',
                  'is-theme-teal',
                  'is-theme-terracotta',
                  'is-theme-sand',
                ];
                return (
                  <ScrollStackItem
                    key={row.figure}
                    itemClassName={`stack3d-card ${themes[idx % themes.length]}`}
                  >
                    <div className="stack3d-card-top">
                      <span className="stack3d-figure">{row.figure}</span>
                      <span className="stack3d-index">
                        {String(idx + 1).padStart(2, '0')} / 0{PROOF_OUTCOMES.length}
                      </span>
                    </div>
                    <p className="stack3d-context">{row.context}</p>
                  </ScrollStackItem>
                );
              })}
            </ScrollStack>
          </div>
        </div>
      </section>

      {/* D2. PARTNERING WITH INSTITUTIONS */}
      <section className="pyr-section pyr-light home-partners">
        <div className="pyr-shell pyr-grid">
          <div className="home-partners-head" data-anim="lead">
            <h2>Partnering with institutions to achieve better outcomes.</h2>
            <p className="home-partners-lead">
              We work with educational institutions to strengthen student capabilities, improve
              placement readiness, modernise education processes and support institutional growth.
            </p>
          </div>
          <div className="home-partners-ctrl" data-anim="lead">
            <button
              type="button"
              aria-pressed={partnersPaused}
              onClick={() => setPartnersPaused((p) => !p)}
              className="pyr-btn pyr-btn-outline"
            >
              {partnersPaused ? 'Resume stream' : 'Pause stream'}
            </button>
          </div>
        </div>

        <div className={`home-marquee-wrap ${partnersPaused ? 'is-paused' : ''}`}>
          <div className="home-marquee-viewport">
            <div className="home-marquee-track">
              <div className="home-marquee-group">
                {PARTNER_INSTITUTIONS.map((inst) => (
                  <div key={inst.short} className="home-partner-tile">
                    <strong>{inst.short}</strong>
                    <div>
                      <span>{inst.name}</span>
                      <small>{inst.city}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="home-marquee-group" aria-hidden="true">
                {PARTNER_INSTITUTIONS.map((inst) => (
                  <div key={`${inst.short}-clone`} className="home-partner-tile">
                    <strong>{inst.short}</strong>
                    <div>
                      <span>{inst.name}</span>
                      <small>{inst.city}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="home-marquee-viewport home-marquee-secondary">
            <div className="home-marquee-track is-reverse">
              <div className="home-marquee-group">
                {RECRUITER_PARTNERS.map((name) => (
                  <div key={name} className="home-recruiter-tile">
                    {name}
                  </div>
                ))}
              </div>
              <div className="home-marquee-group" aria-hidden="true">
                {RECRUITER_PARTNERS.map((name) => (
                  <div key={`${name}-clone`} className="home-recruiter-tile">
                    {name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. FOUNDER */}
      <section className="pyr-section pyr-light home-founder">
        <div className="pyr-shell pyr-grid">
          <div className="home-founder-quote-col" data-anim="lead">
            <blockquote className="home-founder-quote" style={{ margin: 0 }}>
              &ldquo;{FOUNDER_DATA.quote}&rdquo;
            </blockquote>
            <div className="home-founder-by">
              <strong>{FOUNDER_DATA.name}</strong>
              <span>{FOUNDER_DATA.role}</span>
            </div>
            <div style={{ marginTop: '1.75rem' }}>
              <Link to="/founder" className="pyr-text-action">
                Read the company story
              </Link>
            </div>
          </div>
          <div className="home-founder-media-col">
            <img
              src="/images/placement-mentorship.jpg"
              alt="Mentorship session with engineering students"
              width="600"
              height="750"
              loading="lazy"
              className="home-founder-portrait"
            />
          </div>
        </div>
      </section>

      {/* G. CLOSING CTA */}
      <section className="home-closing">
        <div className="pyr-shell">
          <div className="home-closing-step-1">
            <div className="home-closing-step-2">
              <h2>Start with an institutional audit.</h2>
              <div className="pyr-btn-group">
                <Link to="/contact" className="pyr-btn pyr-btn-apex">
                  Book an institutional audit
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
