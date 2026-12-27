import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OfferingArt } from '../components/OfferingArt';
import { ParticlePyramid } from '../components/ParticlePyramid';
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
  useDocumentMeta(
    'Pyramid Innovations | Built Course by Course for Institutional Outcomes',
    'Pyramid Innovations partners with colleges and universities to align admissions, 240-hour training, and five connected EdTech platforms.'
  );

  const rootRef = useRef(null);
  const heroRevealRanRef = useRef(false);
  const heroRevealCtxRef = useRef(null);
  const partnerSectionRef = useRef(null);
  const collegeViewportRef = useRef(null);
  const collegeGroupRef = useRef(null);
  const tileRefs = useRef({});
  const collegePausedRef = useRef(false);
  const collegeHoverRef = useRef(false);
  const popoutOpenRef = useRef(false);
  const popoutClosingRef = useRef(false);
  const mobileOpenRef = useRef(false);
  const scrollPosRef = useRef(0);
  const popoutCloseTimerRef = useRef(null);
  const popoutUnmountTimerRef = useRef(null);
  const hoverIntentTimerRef = useRef(null);
  const popoutRafRef = useRef(null);
  const scrollSpeedRef = useRef(36);
  const [partnersPaused, setPartnersPaused] = useState(prefersReducedMotion);
  // Desktop pop-out card state: { tileKey, inst, startRect, targetRect, open, partedMap }
  const [popout, setPopout] = useState(null);
  // Mobile tap-to-expand card state (renders cleanly below the college ribbon)
  const [mobilePartner, setMobilePartner] = useState(null);

  collegePausedRef.current = partnersPaused;
  popoutOpenRef.current = Boolean(popout);
  mobileOpenRef.current = Boolean(mobilePartner);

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

  // Infinite auto-scrolling horizontal ribbon bar for partner colleges.
  // Supports native horizontal scrollbar / trackpad / wheel scrolling and
  // freezes immediately on hover, while a card is expanded, or when paused.
  useEffect(() => {
    const viewport = collegeViewportRef.current;
    const firstGroup = collegeGroupRef.current;
    if (!viewport || !firstGroup) return undefined;

    let rafId = 0;
    let lastTime = performance.now();
    let userDragging = false;
    const targetSpeedPxPerSec = 36;

    const getLoopWidth = () => firstGroup.getBoundingClientRect().width;

    // Keep native manual scroll inside [0, loopWidth) seamlessly
    const onScroll = () => {
      const loopW = getLoopWidth();
      if (loopW <= 0) return;
      if (viewport.scrollLeft >= loopW) {
        viewport.scrollLeft -= loopW;
      } else if (viewport.scrollLeft < 0) {
        viewport.scrollLeft += loopW;
      }
      scrollPosRef.current = viewport.scrollLeft;
    };

    const onPointerDown = () => {
      userDragging = true;
    };
    const onPointerUp = () => {
      userDragging = false;
      scrollPosRef.current = viewport.scrollLeft;
      lastTime = performance.now();
    };

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const loopW = getLoopWidth();
      const shouldPause =
        collegePausedRef.current ||
        collegeHoverRef.current ||
        popoutOpenRef.current ||
        mobileOpenRef.current ||
        userDragging ||
        document.hidden;

      if (shouldPause) {
        // Stop promptly when hovering/paused so card coordinates stay exact
        scrollSpeedRef.current = 0;
      } else if (loopW > 0) {
        // Ramp smoothly back up to cruising speed after closing a card
        scrollSpeedRef.current += (targetSpeedPxPerSec - scrollSpeedRef.current) * Math.min(1, dt * 2.8);
        scrollPosRef.current += scrollSpeedRef.current * dt;
        if (scrollPosRef.current >= loopW) {
          scrollPosRef.current -= loopW;
        }
        viewport.scrollLeft = scrollPosRef.current;
      }

      rafId = requestAnimationFrame(step);
    };

    scrollPosRef.current = viewport.scrollLeft;
    viewport.addEventListener('scroll', onScroll, { passive: true });
    viewport.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      viewport.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  // Cleanup pop-out timers on unmount
  useEffect(() => {
    return () => {
      if (popoutCloseTimerRef.current) clearTimeout(popoutCloseTimerRef.current);
      if (popoutUnmountTimerRef.current) clearTimeout(popoutUnmountTimerRef.current);
      if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
      if (popoutRafRef.current) cancelAnimationFrame(popoutRafRef.current);
    };
  }, []);

  // Close pop-out / mobile panel on Escape or resize across breakpoint
  useEffect(() => {
    if (!popout && !mobilePartner) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        collegeHoverRef.current = false;
        setPopout(null);
        setMobilePartner(null);
      }
    };
    const onResize = () => {
      collegeHoverRef.current = false;
      setPopout(null);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [popout, mobilePartner]);

  const isHoverDevice = () =>
    typeof window !== 'undefined' &&
    window.innerWidth >= 768 &&
    window.matchMedia &&
    window.matchMedia('(hover: hover)').matches;

  const cancelPopoutTimers = () => {
    if (popoutCloseTimerRef.current) {
      clearTimeout(popoutCloseTimerRef.current);
      popoutCloseTimerRef.current = null;
    }
    if (popoutUnmountTimerRef.current) {
      clearTimeout(popoutUnmountTimerRef.current);
      popoutUnmountTimerRef.current = null;
    }
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    if (popoutRafRef.current) {
      cancelAnimationFrame(popoutRafRef.current);
      popoutRafRef.current = null;
    }
  };

  const getPopoutDimensions = () => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
    if (vw >= 1024) {
      return { width: 520, height: 308 };
    }
    return { width: Math.min(460, Math.max(340, vw - 48)), height: 308 };
  };

  const openPopout = (inst, tileKey, tileEl) => {
    const sectionEl = partnerSectionRef.current;
    const viewportEl = collegeViewportRef.current;
    if (!sectionEl || !tileEl) return;

    // Ignore re-triggering while actively keeping the same card open
    if (popoutOpenRef.current && !popoutClosingRef.current && popout?.tileKey === tileKey) {
      cancelPopoutTimers();
      setPopout((prev) => (prev ? { ...prev, open: true } : null));
      return;
    }

    // Freeze infinite scroll bar synchronously BEFORE measuring any DOM rects
    collegeHoverRef.current = true;
    popoutClosingRef.current = false;
    cancelPopoutTimers();

    const sRect = sectionEl.getBoundingClientRect();
    const tRect = tileEl.getBoundingClientRect();
    const vRect = viewportEl ? viewportEl.getBoundingClientRect() : sRect;
    const padX = 24;

    const { width: targetWidth, height: targetHeight } = getPopoutDimensions();

    const startLeft = tRect.left - sRect.left;
    const startTop = tRect.top - sRect.top;
    const tileCenterX = tRect.left + tRect.width / 2;

    // Anchor expanded card strictly downward from the top of the college ribbon
    // so it NEVER covers the heading/lead text above, while the ribbon smoothly opens
    // downward to keep the recruiter strip cleanly below it.
    const stageTop = vRect.top - sRect.top;
    const targetTop = stageTop + 6;

    const maxLeft = Math.max(padX, sRect.width - targetWidth - padX);
    const desiredLeft = tileCenterX - sRect.left - targetWidth / 2;
    const targetLeft = Math.min(maxLeft, Math.max(padX, desiredLeft));

    // Calculate how much left/right surrounding tiles must slide outward to open
    // a clean gap matching the expanded card width (without disappearing off-screen).
    const startRight = startLeft + tRect.width;
    const targetRight = targetLeft + targetWidth;
    const gapExtra = 18;
    const shiftLeft = Math.max(0, Math.round(startLeft - targetLeft + gapExtra));
    const shiftRight = Math.max(0, Math.round(targetRight - startRight + gapExtra));

    const partedMap = {};
    Object.entries(tileRefs.current).forEach(([key, el]) => {
      if (!el) return;
      if (key === tileKey) {
        partedMap[key] = 'self';
        return;
      }
      const r = el.getBoundingClientRect();
      const centerX = r.left + r.width / 2;
      partedMap[key] = centerX < tileCenterX ? 'left' : 'right';
    });

    const startRect = {
      left: startLeft,
      top: startTop,
      width: tRect.width,
      height: tRect.height,
    };

    const targetRect = {
      left: targetLeft,
      top: targetTop,
      width: targetWidth,
      height: targetHeight,
      shiftLeft,
      shiftRight,
    };

    setPopout({ tileKey, inst, startRect, targetRect, partedMap, open: false });

    // Double rAF guarantees the browser paints startRect BEFORE transitioning to targetRect
    // so every single card consistently animates to the exact same predefined dimensions.
    popoutRafRef.current = requestAnimationFrame(() => {
      popoutRafRef.current = requestAnimationFrame(() => {
        setPopout((prev) =>
          prev && prev.tileKey === tileKey && !popoutClosingRef.current
            ? { ...prev, open: true }
            : prev
        );
      });
    });
  };

  const closePopoutNow = () => {
    if (popoutCloseTimerRef.current) {
      clearTimeout(popoutCloseTimerRef.current);
      popoutCloseTimerRef.current = null;
    }
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    popoutClosingRef.current = true;
    setPopout((prev) => (prev ? { ...prev, open: false } : null));
    if (popoutUnmountTimerRef.current) clearTimeout(popoutUnmountTimerRef.current);
    popoutUnmountTimerRef.current = setTimeout(() => {
      popoutClosingRef.current = false;
      setPopout(null);
      collegeHoverRef.current = false;
    }, 640);
  };

  const schedulePopoutClose = (delayMs = 220) => {
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    if (popoutCloseTimerRef.current) clearTimeout(popoutCloseTimerRef.current);
    popoutCloseTimerRef.current = setTimeout(closePopoutNow, delayMs);
  };

  const handleTileEnter = (inst, tileKey, e) => {
    collegeHoverRef.current = true;
    if (!isHoverDevice()) return;
    // Do not interrupt an already-open card with stray events from neighboring tiles
    if (popoutOpenRef.current && !popoutClosingRef.current) return;
    const tileEl = e.currentTarget;
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
    }
    // Gentle hover intent so sweeping the cursor across tiles feels calm, never jarring
    hoverIntentTimerRef.current = setTimeout(() => {
      hoverIntentTimerRef.current = null;
      openPopout(inst, tileKey, tileEl);
    }, 140);
  };

  const handleTileLeave = (tileKey) => {
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    if (!isHoverDevice()) {
      collegeHoverRef.current = false;
      return;
    }
    // Only allow the active hovered tile to schedule closing
    if (popout && popout.tileKey === tileKey && !popoutClosingRef.current) {
      schedulePopoutClose(220);
    } else if (!popoutOpenRef.current) {
      collegeHoverRef.current = false;
    }
  };

  const handleTileClick = (inst, tileKey, e) => {
    if (isHoverDevice()) {
      if (popout && popout.tileKey === tileKey && popout.open && !popoutClosingRef.current) {
        closePopoutNow();
      } else {
        openPopout(inst, tileKey, e.currentTarget);
      }
      return;
    }
    setMobilePartner((prev) => (prev && prev.short === inst.short ? null : inst));
  };

  const handleTileFocus = (inst, tileKey, e) => {
    if (!isHoverDevice()) return;
    try {
      if (e.currentTarget.matches(':focus-visible')) {
        openPopout(inst, tileKey, e.currentTarget);
      }
    } catch {
      // Ignore unsupported selector errors
    }
  };

  const handleTileBlur = (tileKey) => {
    if (!isHoverDevice()) return;
    if (popout && popout.tileKey === tileKey && !popoutClosingRef.current) {
      schedulePopoutClose(120);
    }
  };

  const ribbonPaused = partnersPaused || Boolean(popout) || Boolean(mobilePartner);
  const isParted = Boolean(popout && popout.open);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const reveal = gsap.timeline({
        scrollTrigger: { trigger: '.home-proof-metrics', start: 'top 84%', once: true },
        defaults: { ease: 'power3.out', clearProps: 'transform,opacity' },
      });
      reveal
        .from('.proof-rule', { scaleX: 0, duration: 0.75, stagger: 0.09 })
        .from('.proof-value', { yPercent: 105, duration: 0.85, stagger: 0.09 }, 0.08)
        .from('.proof-label', { y: 8, opacity: 0, duration: 0.5, stagger: 0.09 }, 0.3);

      // Scroll-triggered editorial reveals across Home sections
      const cleanupSections = initSectionAnimations(rootRef.current);

      gsap.from('.home-audit', {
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
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef}>
      <section className={`home-hero pyr-light ${introPhase === 'playing' ? 'is-hero-waiting' : ''}`}>
        <div className="pyr-shell pyr-grid home-hero-shell">
          <div className="home-hero-left">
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

            <p className="home-hero-promise home-hero-item">
              We work with colleges to prepare students for campus hiring through 240 hours of coding practice, projects and mock interviews.
            </p>

            <div className="home-hero-actions home-hero-item">
              <div className="pyr-btn-group">
                <ActionLink variant="primary" to="/contact">Book an institutional audit</ActionLink>
                <Link to="/programs" className="pyr-text-action">
                  See the programs
                </Link>
              </div>
            </div>
          </div>

          <div className="home-hero-pyramid home-hero-item">
            <ParticlePyramid />
          </div>
        </div>
      </section>

      <section className="home-services" aria-labelledby="services-title">
        <div className="pyr-shell">
          <h2 id="services-title">Our services</h2>
          <ol className="service-list">
            {OFFERINGS.map(({ num, name, studentsGet, collegeGets }) => (
              <li key={num} className="service-row">
                <div className="service-heading">
                  <span aria-hidden="true">{num}</span>
                  <h3>{name}</h3>
                </div>
                <OfferingArt number={num} />
                <dl>
                  <div><dt>For students</dt><dd>{studentsGet}</dd></div>
                  <div><dt>For colleges</dt><dd>{collegeGets}</dd></div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-proof" aria-labelledby="home-proof-title">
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

      <section ref={partnerSectionRef} className="pyr-section pyr-light home-partners">
        <div className="pyr-shell home-section-heading">
          <div className="home-partners-head">
            <h2>Colleges we work with</h2>
            <p className="home-partners-lead">
              Select a college to see the courses we taught and what changed for its students.
            </p>
          </div>
          <ActionLink variant="cream" to="/testimonials#institutions">Institutions we work with</ActionLink>
        </div>

        <div className={`home-marquee-wrap ${ribbonPaused ? 'is-paused' : ''}`}>
          {/* Primary infinite scroll bar: All Partner Colleges (dedicated vertical stage
              so expanded cards never overlap the heading, lead text, or bottom links) */}
          <div
            ref={collegeViewportRef}
            className={`home-marquee-viewport home-college-scrollbar ${isParted ? 'is-parted' : ''}`}
            style={
              popout && popout.open
                ? {
                  '--shift-left': `-${popout.targetRect.shiftLeft}px`,
                  '--shift-right': `${popout.targetRect.shiftRight}px`,
                }
                : undefined
            }
            onMouseEnter={() => {
              collegeHoverRef.current = true;
            }}
            onMouseLeave={() => {
              if (!popoutOpenRef.current) {
                collegeHoverRef.current = false;
              }
            }}
          >
            <div className="home-marquee-track-js">
              {[0, 1].map((groupIdx) => (
                <div
                  key={groupIdx}
                  ref={groupIdx === 0 ? collegeGroupRef : undefined}
                  className="home-marquee-group"
                  aria-hidden={groupIdx === 1 ? 'true' : undefined}
                >
                  {PARTNER_INSTITUTIONS.map((inst) => {
                    const tileKey = `${groupIdx}-${inst.short}`;
                    const partState = popout && popout.open ? popout.partedMap[tileKey] : null;
                    const partClass =
                      partState === 'left'
                        ? 'is-parted-left'
                        : partState === 'right'
                          ? 'is-parted-right'
                          : partState === 'self'
                            ? 'is-parted-self'
                            : '';
                    return (
                      <button
                        key={tileKey}
                        ref={(el) => {
                          tileRefs.current[tileKey] = el;
                        }}
                        type="button"
                        tabIndex={groupIdx === 1 ? -1 : undefined}
                        className={`home-partner-tile ${partClass} ${mobilePartner?.short === inst.short ? 'is-active' : ''
                          }`}
                        aria-expanded={
                          (popout?.tileKey === tileKey && popout.open) ||
                          mobilePartner?.short === inst.short
                        }
                        onMouseEnter={(e) => handleTileEnter(inst, tileKey, e)}
                        onMouseLeave={() => handleTileLeave(tileKey)}
                        onClick={(e) => handleTileClick(inst, tileKey, e)}
                        onFocus={(e) => handleTileFocus(inst, tileKey, e)}
                        onBlur={() => handleTileBlur(tileKey)}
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
              ))}
            </div>
          </div>

          {/* Mobile tap-to-expand detail panel (renders cleanly below college ribbon) */}
          {mobilePartner && (
            <div className="pyr-shell partner-mobile-panel-wrap">
              <div className="partner-mobile-panel" role="region" aria-label={mobilePartner.name}>
                <button
                  type="button"
                  className="partner-popout-close"
                  aria-label="Close institution details"
                  onClick={() => setMobilePartner(null)}
                >
                  ×
                </button>
                <div className="partner-popout-head">
                  <span
                    className={`partner-card-logo ${mobilePartner.logo ? 'has-image' : 'is-filled'}`}
                    aria-hidden={mobilePartner.logo ? undefined : 'true'}
                  >
                    {mobilePartner.logo ? (
                      <img
                        src={mobilePartner.logo}
                        alt={`${mobilePartner.name} logo`}
                        className="home-partner-logo-img"
                        decoding="async"
                      />
                    ) : (
                      mobilePartner.short
                    )}
                  </span>
                  <div className="partner-popout-heading">
                    <h3 className="partner-popout-name">{mobilePartner.name}</h3>
                    <span className="partner-card-city">{mobilePartner.city}</span>
                  </div>
                </div>
                <div className="partner-popout-body">
                  <div className="partner-card-block">
                    <span className="partner-card-label">Courses Taught</span>
                    <ul className="partner-card-courses" role="list">
                      {mobilePartner.courses.map((course) => (
                        <li key={course}>{course}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="partner-card-block">
                    <span className="partner-card-label">Partnership Impact</span>
                    <p className="partner-card-desc">{mobilePartner.improvement}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Secondary running ribbon: Recruiter Partners */}
          <div className="home-marquee-viewport home-marquee-secondary">
            <div className="home-marquee-track is-reverse">
              <div className="home-marquee-group">
                {RECRUITER_PARTNERS.map((recruiter) => (
                  <div key={recruiter.name} className="home-recruiter-tile">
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
              <div className="home-marquee-group" aria-hidden="true">
                {RECRUITER_PARTNERS.map((recruiter) => (
                  <div key={`${recruiter.name}-clone`} className="home-recruiter-tile">
                    <span className="home-recruiter-logo">
                      <img
                        src={recruiter.logo}
                        alt=""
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
          </div>
        </div>

        {/* Desktop floating zoom-out card (fixed predefined dimensions, sole focus while
            all surrounding cards physically slide off-screen) */}
        {popout && (
          <div
            className={`partner-popout-card ${popout.open ? 'is-open' : ''}`}
            role="region"
            aria-label={popout.inst.name}
            style={{
              left: `${popout.open ? popout.targetRect.left : popout.startRect.left}px`,
              top: `${popout.open ? popout.targetRect.top : popout.startRect.top}px`,
              width: `${popout.open ? popout.targetRect.width : popout.startRect.width}px`,
              height: `${popout.open ? popout.targetRect.height : popout.startRect.height}px`,
            }}
            onMouseEnter={() => {
              collegeHoverRef.current = true;
              popoutClosingRef.current = false;
              cancelPopoutTimers();
              setPopout((prev) => (prev ? { ...prev, open: true } : null));
            }}
            onMouseLeave={() => schedulePopoutClose(220)}
          >
            <div className="partner-popout-head">
              <span
                className={`partner-card-logo ${popout.inst.logo ? 'has-image' : 'is-filled'}`}
                aria-hidden={popout.inst.logo ? undefined : 'true'}
              >
                {popout.inst.logo ? (
                  <img
                    src={popout.inst.logo}
                    alt={`${popout.inst.name} logo`}
                    className="home-partner-logo-img"
                    decoding="async"
                  />
                ) : (
                  popout.inst.short
                )}
              </span>
              <div className="partner-popout-heading">
                <h3 className="partner-popout-name">{popout.inst.name}</h3>
                <span className="partner-card-city">{popout.inst.city}</span>
              </div>
            </div>

            <div className="partner-popout-body">
              <div className="partner-card-block">
                <span className="partner-card-label">Courses Taught</span>
                <ul className="partner-card-courses" role="list">
                  {popout.inst.courses.map((course) => (
                    <li key={course}>{course}</li>
                  ))}
                </ul>
              </div>
              <div className="partner-card-block">
                <span className="partner-card-label">Partnership Impact</span>
                <p className="partner-card-desc">{popout.inst.improvement}</p>
              </div>
            </div>
          </div>
        )}

        <div className="pyr-shell home-partners-footer">
          <button
            type="button"
            className="partner-motion"
            aria-label={partnersPaused ? 'Play partner carousel' : 'Pause partner carousel'}
            onClick={() => setPartnersPaused(p => !p)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={partnersPaused ? 'M4 2v12l10-6z' : 'M3 2h3v12H3zm7 0h3v12h-3z'} />
            </svg>
          </button>
          <Link to="/testimonials" className="home-partners-testimonials-link">
            <span>Explore All Testimonials</span>
            <span className="home-partners-testimonials-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      <section id="founder" className="pyr-section pyr-light home-founder">
        <div className="pyr-shell founder-note">
          <h2>From our founder</h2>
          <div className="home-founder-by">
            <img
              src="/images/founder.png"
              alt={FOUNDER_DATA.name}
              width="100"
              height="100"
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
            Read the company story
          </Link>
        </div>
      </section>

      {/* G. CLOSING CTA */}
      <section className="home-closing">
        <div className="pyr-shell home-audit">
          <h2>How ready are your students for placement season?</h2>
          <ActionLink variant="apex" to="/contact">Book an institutional audit</ActionLink>
        </div>
      </section>
    </div>
  );
}
