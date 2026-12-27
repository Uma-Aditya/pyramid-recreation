import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { PyramidLogo } from './PyramidLogo';
import { prefersReducedMotion } from '../lib/motion';

const ROUTE_PRELOADERS = {
  '/': () => import('../pages/HomePage'),
  '/programs': () => import('../pages/ProgramsPage'),
  '/platforms': () => import('../pages/PlatformsPage'),
  '/founder': () => import('../pages/AboutPage'),
  '/contact': () => import('../pages/ContactPage'),
};

const ROUTE_LABELS = {
  '/programs': '240-Hour Programs',
  '/platforms': 'Connected Platforms',
  '/founder': 'Founder & Story',
  '/contact': 'Institutional Audit',
};

export function preloadRoute(pathname) {
  const loader = ROUTE_PRELOADERS[pathname];
  if (loader) {
    return loader().catch(() => {});
  }
  return Promise.resolve();
}

/**
 * MaskedWindowTransition:
 * Uses an even-odd polygon cutout on a fixed architectural layer so the
 * incoming page is revealed directly through an expanding gold-rimmed window
 * without ever clipping .page-shell or leaving the screen blank.
 */
export function MaskedWindowTransition({ pageRef }) {
  const navigate = useNavigate();
  const location = useLocation();
  const layerRef = useRef(null);
  const frameRef = useRef(null);
  const labelRef = useRef(null);
  const isTransitioningRef = useRef(false);
  const locationRef = useRef(location);
  const [overlayState, setOverlayState] = useState({ active: false, label: '' });

  locationRef.current = location;

  useEffect(() => {
    const handleClick = async (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;

      if (anchor.hasAttribute('download')) return;
      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        return;
      }

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const current = locationRef.current;
      const home = url.pathname === '/' && !url.hash;
      const alreadyHome = home && current.pathname === '/' && !current.hash && url.search === current.search;
      if (
        !home &&
        url.pathname === current.pathname &&
        url.search === current.search &&
        (url.hash === current.hash || Boolean(url.hash))
      ) {
        return;
      }

      if (isTransitioningRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (prefersReducedMotion()) {
        if (alreadyHome) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
        return;
      }

      // Let the nav's own click handler dismiss an open menu.
      e.preventDefault();
      if (!home) e.stopPropagation();
      isTransitioningRef.current = true;

      const label = ROUTE_LABELS[url.pathname] || 'Loading';
      setOverlayState({ active: true, home, label });

      const preloadPromise = preloadRoute(url.pathname);
      const isMobile = window.innerWidth < 768;
      const winL = isMobile ? 10 : 24;
      const winR = isMobile ? 90 : 76;
      const winT = isMobile ? 32 : 26;
      const winB = isMobile ? 68 : 74;

      // Safety fallback so overlay can never get stuck
      const safetyTimer = window.setTimeout(() => {
        const mainEl = pageRef.current?.querySelector('.pyr-main');
        if (mainEl) gsap.set(mainEl, { clearProps: 'transform' });
        isTransitioningRef.current = false;
        setOverlayState({ active: false, label: '' });
      }, 3000);

      const updateCutout = (l, r, t, b) => {
        const layer = layerRef.current;
        const frame = frameRef.current;
        if (layer) {
          layer.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${l}% ${t}%, ${r}% ${t}%, ${r}% ${b}%, ${l}% ${b}%, ${l}% ${t}%)`;
        }
        if (frame) {
          frame.style.left = `${l}%`;
          frame.style.top = `${t}%`;
          frame.style.width = `${Math.max(0, r - l)}%`;
          frame.style.height = `${Math.max(0, b - t)}%`;
        }
      };

      const box = { l: 0, r: 100, t: 0, b: 100 };

      // Phase 1: Sweep the architectural mask inward to a sharp central window
      await new Promise((resolve) => {
        requestAnimationFrame(() => {
          updateCutout(0, 100, 0, 100);
          const tl = gsap.timeline({ onComplete: resolve });
          tl.to(box, {
            l: winL,
            r: winR,
            t: winT,
            b: winB,
            duration: 0.36,
            ease: 'power3.inOut',
            onUpdate: () => updateCutout(box.l, box.r, box.t, box.b),
          });
          if (labelRef.current) {
            tl.fromTo(
              labelRef.current,
              { opacity: 0, y: home ? 0 : 12 },
              { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' },
              0.12
            );
          }
          // Brief shutter close on center slit while swapping route
          tl.to(box, {
            delay: home ? 0.35 : 0,
            t: 50,
            b: 50,
            duration: 0.16,
            ease: 'power2.in',
            onUpdate: () => updateCutout(box.l, box.r, box.t, box.b),
          });
        });
      });

      await preloadPromise;
      if (alreadyHome) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        navigate(`${url.pathname}${url.search}${url.hash}`);
      }

      // Phase 2: Blast the masked window open to reveal the incoming page
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const mainEl = pageRef.current?.querySelector('.pyr-main');
          const tl = gsap.timeline({
            onComplete: () => {
              window.clearTimeout(safetyTimer);
              if (mainEl) {
                gsap.set(mainEl, { clearProps: 'transform' });
              }
              isTransitioningRef.current = false;
              setOverlayState({ active: false, label: '' });
            },
          });

          if (labelRef.current) {
            tl.to(
              labelRef.current,
              { opacity: 0, y: -10, duration: 0.22, ease: 'power2.in' },
              0
            );
          }

          tl.to(
            box,
            {
              l: 0,
              r: 100,
              t: 0,
              b: 100,
              duration: 0.72,
              ease: 'expo.inOut',
              onUpdate: () => updateCutout(box.l, box.r, box.t, box.b),
            },
            0
          );

          if (mainEl) {
            tl.fromTo(
              mainEl,
              { scale: 1.07, y: 26 },
              {
                scale: 1,
                y: 0,
                duration: 0.78,
                ease: 'power3.out',
              },
              0.04
            );
          }
        });
      });
    };

    document.addEventListener('click', handleClick, { capture: true });
    return () => document.removeEventListener('click', handleClick, { capture: true });
  }, [navigate, pageRef]);

  if (!overlayState.active) return null;

  return (
    <div className="masked-transition-root" aria-hidden="true">
      {overlayState.home && (
        <div ref={labelRef} className="masked-transition-brand">
          <PyramidLogo />
        </div>
      )}
      <div ref={layerRef} className="masked-transition-layer" />
      <div ref={frameRef} className="masked-transition-frame">
        {!overlayState.home && (
          <span ref={labelRef} className="masked-transition-label">
            {overlayState.label}
          </span>
        )}
      </div>
    </div>
  );
}
