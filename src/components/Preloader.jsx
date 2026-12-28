import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PyramidLogo } from './PyramidLogo';

const STROKE_ORDER = ['P', 'y', 'r', 'a', 'm', 'i', 'd', 'i-dot'];

export function Preloader({ navLogoRef, pageRef, onRevealStart, onComplete, slow = false }) {
  const overlayRef = useRef(null);
  const ringRef = useRef(null);
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const strokeRefs = useRef({});
  const maskPathRefs = useRef({});
  const flowerRef = useRef(null);
  const innovationsRefs = useRef([]);
  const penDotRef = useRef(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    let tl = null;
    let safetyTimer = null;
    let cancelled = false;

    const finishHandoff = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      if (tl) {
        tl.kill();
        tl = null;
      }
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }

      // Single-frame handoff: show navbar logo and remove preloader
      requestAnimationFrame(() => {
        if (navLogoRef.current) {
          navLogoRef.current.style.visibility = 'visible';
          navLogoRef.current.style.opacity = '1';
        }
        document.documentElement.style.overflow = '';
        if (pageRef.current) {
          pageRef.current.inert = false;
        }
        if (document.querySelector('.fly-hero-inner')) {
          gsap.set('.fly-hero-inner', { clearProps: 'transform,opacity' });
        }
        try {
          sessionStorage.setItem('pyramid_intro_played', '1');
        } catch {
          // Ignore storage errors
        }
        onComplete();
      });
    };

    // Lock scroll and make underlying page inert
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';
    if (pageRef.current) {
      pageRef.current.inert = true;
    }
    if (navLogoRef.current) {
      navLogoRef.current.style.visibility = 'hidden';
      navLogoRef.current.style.opacity = '0';
    }

    // 8s safety timeout (scaled for ?slow=1)
    const timeoutMs = slow ? 32000 : 8000;
    safetyTimer = setTimeout(finishHandoff, timeoutMs);

    const onViewportChange = () => {
      finishHandoff();
    };
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);

    const startTimeline = async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed even if fonts check fails
      }

      if (cancelled || finishedRef.current) return;

      try {
        const svgEl = svgRef.current;
        const wrapEl = wrapRef.current;
        const overlayEl = overlayRef.current;
        const ringEl = ringRef.current;
        const flowerEl = flowerRef.current;
        const penDotEl = penDotRef.current;
        const navEl = navLogoRef.current;

        if (!svgEl || !wrapEl || !overlayEl || !ringEl || !flowerEl || !navEl) {
          finishHandoff();
          return;
        }

        const reducedMotion =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reducedMotion) {
          // Reveal all masks immediately, hold briefly, then cross-fade
          STROKE_ORDER.forEach((id) => {
            const mp = maskPathRefs.current[id];
            if (mp) {
              mp.style.visibility = 'visible';
              mp.setAttribute('stroke-dashoffset', '0');
            }
          });
          tl = gsap.timeline({ onComplete: finishHandoff });
          tl.to([overlayEl, wrapEl], {
            opacity: 0,
            duration: 0.45,
            delay: 0.55,
            ease: 'power2.out',
          });
          return;
        }

        // Measure flower center on screen before any transform
        const flowerBox = flowerEl.getBBox();
        const ctm = svgEl.getScreenCTM();
        const pt = svgEl.createSVGPoint();
        pt.x = flowerBox.x + flowerBox.width / 2;
        pt.y = flowerBox.y + flowerBox.height / 2;
        const flowerScreen = pt.matrixTransform(ctm);
        const fx = flowerScreen.x;
        const fy = flowerScreen.y;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const maxR =
          Math.max(
            Math.hypot(fx, fy),
            Math.hypot(vw - fx, fy),
            Math.hypot(fx, vh - fy),
            Math.hypot(vw - fx, vh - fy)
          ) + 2;

        overlayEl.style.setProperty('--x', `${fx}px`);
        overlayEl.style.setProperty('--y', `${fy}px`);
        overlayEl.style.setProperty('--r', '0px');
        ringEl.style.left = `${fx}px`;
        ringEl.style.top = `${fy}px`;

        // Measure flight target (preloader wrap -> navbar logo)
        const startRect = wrapEl.getBoundingClientRect();
        const targetRect = navEl.getBoundingClientRect();
        const targetX = targetRect.left - startRect.left;
        const targetY = targetRect.top - startRect.top;
        const targetScale = targetRect.width / startRect.width;
        const arcHeight = Math.min(88, Math.abs(targetY) * 0.25 + 28);

        // Initial states for signature
        gsap.set(flowerEl, {
          scale: 0,
          rotation: -90,
          transformOrigin: 'center center',
          transformBox: 'fill-box',
        });
        const innovEls = innovationsRefs.current.filter(Boolean);
        gsap.set(innovEls, { opacity: 0, y: 16 });

        // Compute handwriting durations proportional to path lengths (0 to 2.6s)
        const letterIds = ['P', 'y', 'r', 'a', 'm', 'i', 'd'];
        const lengths = {};
        letterIds.forEach((id) => {
          const el = strokeRefs.current[id];
          lengths[id] = el ? el.getTotalLength() : 100;
        });
        const dotEl = strokeRefs.current['i-dot'];
        const dotLen = dotEl ? dotEl.getTotalLength() : 36;

        const overlap = 0.05;
        const penLift = 0.12;
        const dotDur = 0.14;
        const targetTotal = 2.6;
        // Total time = sum(durs) - 6 * overlap + penLift + dotDur = 2.60
        const rawSum = targetTotal + 6 * overlap - penLift - dotDur;
        const totalLetterLen = letterIds.reduce((s, id) => s + lengths[id], 0);

        // Single GSAP timeline
        tl = gsap.timeline({
          onComplete: finishHandoff,
        });
        if (slow) {
          tl.timeScale(0.25);
        }

        let cursor = 0;
        letterIds.forEach((id, idx) => {
          const dur = (lengths[id] / totalLetterLen) * rawSum;
          const startAt = idx === 0 ? 0 : cursor - overlap;
          const strokeEl = strokeRefs.current[id];
          const maskEl = maskPathRefs.current[id];
          const len = lengths[id];
          const proxy = { p: 0 };

          tl.call(
            () => {
              if (maskEl) maskEl.style.visibility = 'visible';
              if (penDotEl) penDotEl.setAttribute('opacity', '0.55');
            },
            null,
            startAt
          );

          tl.to(
            proxy,
            {
              p: 1,
              duration: dur,
              ease: 'power1.inOut',
              onUpdate: () => {
                if (maskEl) {
                  maskEl.setAttribute('stroke-dashoffset', (1 - proxy.p).toFixed(4));
                }
                if (strokeEl && penDotEl) {
                  const pPt = strokeEl.getPointAtLength(proxy.p * len);
                  penDotEl.setAttribute('cx', pPt.x.toFixed(2));
                  penDotEl.setAttribute('cy', pPt.y.toFixed(2));
                }
              },
            },
            startAt
          );

          cursor = startAt + dur;
        });

        // Short pen lift before i-dot
        const dotStart = cursor + penLift;
        const dotMaskEl = maskPathRefs.current['i-dot'];
        const dotProxy = { p: 0 };

        tl.call(
          () => {
            if (dotMaskEl) dotMaskEl.style.visibility = 'visible';
            if (penDotEl) penDotEl.setAttribute('opacity', '0.42');
          },
          null,
          dotStart
        );

        tl.to(
          dotProxy,
          {
            p: 1,
            duration: dotDur,
            ease: 'power1.out',
            onUpdate: () => {
              if (dotMaskEl) {
                dotMaskEl.setAttribute('stroke-dashoffset', (1 - dotProxy.p).toFixed(4));
              }
              if (dotEl && penDotEl) {
                const pPt = dotEl.getPointAtLength(dotProxy.p * dotLen);
                penDotEl.setAttribute('cx', pPt.x.toFixed(2));
                penDotEl.setAttribute('cy', pPt.y.toFixed(2));
              }
            },
          },
          dotStart
        );

        // Hide pen-tip dot as handwriting finishes (2.6s)
        tl.to(
          penDotEl,
          {
            attr: { opacity: 0 },
            duration: 0.12,
            ease: 'power1.out',
          },
          2.56
        );

        // Signature (2.4s to 3.3s): flower + INNOVATIONS, then 0.3s hold
        tl.to(
          flowerEl,
          {
            scale: 1,
            rotation: 0,
            duration: 0.55,
            ease: 'back.out(1.4)',
          },
          2.4
        );

        tl.to(
          innovEls,
          {
            opacity: 1,
            y: 0,
            duration: 0.25,
            stagger: 0.05,
            ease: 'power2.out',
          },
          2.55
        );

        // Hold 0.3s -> Iris, flight, and hero reveal start together once at 3.60s
        const revealAt = 3.6;
        const revealDur = 1.3;

        if (typeof onRevealStart === 'function') {
          tl.call(onRevealStart, null, revealAt);
        }

        const heroInner = pageRef.current?.querySelector('.fly-hero-inner');
        if (heroInner) {
          gsap.set(heroInner, { scale: 1.16, y: 36, opacity: 0.45, transformOrigin: 'center center' });
          tl.to(
            heroInner,
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: revealDur,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            },
            revealAt
          );
        }

        const irisProxy = { r: 0 };
        tl.set(ringEl, { opacity: 0.9 }, revealAt);
        tl.to(
          irisProxy,
          {
            r: maxR,
            duration: revealDur,
            ease: 'expo.inOut',
            onUpdate: () => {
              const rPx = `${irisProxy.r.toFixed(2)}px`;
              const dPx = `${(irisProxy.r * 2).toFixed(2)}px`;
              overlayEl.style.setProperty('--r', rPx);
              ringEl.style.width = dPx;
              ringEl.style.height = dPx;
            },
          },
          revealAt
        );

        tl.to(
          ringEl,
          {
            opacity: 0,
            duration: revealDur * 0.5,
            ease: 'power2.out',
          },
          revealAt + revealDur * 0.5
        );

        // Fall back to a fade if the logo has no measurable target.
        if (!targetRect.width) {
          tl.to(wrapEl, {
            opacity: 0,
            scale: 0.96,
            duration: revealDur * 0.48,
            ease: 'power2.inOut',
          }, revealAt);
          return;
        }

        // Flight: transform-only (x, y, scale, origin top left) with slight upward arc
        const flightProxy = { p: 0 };
        gsap.set(wrapEl, { transformOrigin: 'top left' });
        tl.to(
          flightProxy,
          {
            p: 1,
            duration: revealDur,
            ease: 'power3.inOut',
            onUpdate: () => {
              const p = flightProxy.p;
              const x = targetX * p;
              const y = targetY * p - Math.sin(p * Math.PI) * arcHeight;
              const scale = 1 + (targetScale - 1) * p;
              gsap.set(wrapEl, { x, y, scale });
            },
          },
          revealAt
        );
      } catch {
        finishHandoff();
      }
    };

    startTimeline();

    return () => {
      cancelled = true;
      if (tl) tl.kill();
      if (safetyTimer) clearTimeout(safetyTimer);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      document.documentElement.style.overflow = '';
      if (pageRef.current) {
        pageRef.current.inert = false;
      }
    };
  }, [navLogoRef, pageRef, onRevealStart, onComplete, slow]);

  return (
    <>
      <div ref={overlayRef} className="preloader-overlay" aria-hidden="true" />
      <div ref={ringRef} className="preloader-ring" aria-hidden="true" />
      <div className="preloader-logo-stage" aria-hidden="true">
        <div ref={wrapRef} className="preloader-logo-wrap">
          <PyramidLogo
            ref={svgRef}
            masked
            strokeRefs={strokeRefs}
            maskPathRefs={maskPathRefs}
            flowerRef={flowerRef}
            innovationsRefs={innovationsRefs}
            penDotRef={penDotRef}
          />
        </div>
      </div>
      <button
        type="button"
        className="preloader-skip"
        onClick={() => {
          if (finishedRef.current) return;
          finishedRef.current = true;
          if (navLogoRef.current) {
            navLogoRef.current.style.visibility = 'visible';
            navLogoRef.current.style.opacity = '1';
          }
          document.documentElement.style.overflow = '';
          if (pageRef.current) {
            pageRef.current.inert = false;
          }
          try {
            sessionStorage.setItem('pyramid_intro_played', '1');
          } catch {
            // Ignore storage errors
          }
          onComplete();
        }}
      >
        Skip
      </button>
    </>
  );
}
