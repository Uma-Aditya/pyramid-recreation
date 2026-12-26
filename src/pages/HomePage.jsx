import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ColorSweepSection } from '../components/ColorSweepSection';
import { CloudMistTransition } from '../components/CloudMistTransition';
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

export function HomePage({ introPhase = 'done' }) {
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
  const [activeOffering, setActiveOffering] = useState(0);
  const [partnersPaused, setPartnersPaused] = useState(false);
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

          <div className="home-hero-pyramid home-hero-item">
            <ParticlePyramid />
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
              stackPosition="34%"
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

      {/* D2 -> E: Scroll-driven WebGL Cloud Mist Transition */}
      <CloudMistTransition
        secondId="founder"
        firstSection={
          <section ref={partnerSectionRef} className="pyr-section pyr-light home-partners">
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
                  className="pyr-btn pyr-btn-outline home-partners-pause-btn"
                >
                  {partnersPaused ? 'Resume stream' : 'Pause stream'}
                </button>
              </div>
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
              <Link to="/testimonials" className="home-partners-testimonials-link">
                <span>Explore All Testimonials</span>
                <span className="home-partners-testimonials-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </section>
        }
        secondSection={
          <section className="pyr-section pyr-light home-founder">
            <div className="pyr-shell pyr-grid">
              <div className="home-founder-quote-col">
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
        }
      />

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
