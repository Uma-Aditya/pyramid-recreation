import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';

const destinations = {
  '/': ['Home', () => import('../pages/HomePage')],
  '/programs': ['240-Hour Programs', () => import('../pages/ProgramsPage')],
  '/platforms': ['Connected Platforms', () => import('../pages/PlatformsPage')],
  '/founder': ['Founder & Story', () => import('../pages/AboutPage')],
  '/contact': ['Institutional Audit', () => import('../pages/ContactPage')],
  '/testimonials': ['Campus Testimonials', () => import('../pages/TestimonialsPage')],
};

export function MaskedWindowTransition({ pageRef }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [destination, setDestination] = useState(null);
  const active = useRef(null);
  const layer = useRef(null);
  const frame = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    function intercept(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || prefersReducedMotion()) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      let url;
      try { url = new URL(link.href, window.location.href); } catch { return; }
      const path = url.pathname.replace(/\/$/, '') || '/';
      if (url.origin !== window.location.origin || !destinations[path] ||
          path === (location.pathname.replace(/\/$/, '') || '/')) return;

      // Keep propagation intact so the menu's own link handler can close it.
      event.preventDefault();
      if (active.current) return;
      const [title, load] = destinations[path];
      const job = {
        title, home: path === '/', from: location.key,
        to: url.pathname + url.search + url.hash,
        ready: load().catch(() => null),
        navigate,
      };
      active.current = job;
      setDestination(job);
    }
    document.addEventListener('click', intercept, true);
    return () => document.removeEventListener('click', intercept, true);
  }, [location, navigate]);

  useLayoutEffect(() => {
    if (!destination) return;
    const job = destination;
    const phone = window.innerWidth < 768;
    const box = { x: 0, y: 0 };
    const main = pageRef.current.querySelector('.pyr-main');
    function paint() {
      const { x, y } = box;
      const right = 100 - x;
      const bottom = 100 - y;
      layer.current.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${x}% ${y}%,${right}% ${y}%,${right}% ${bottom}%,${x}% ${bottom}%,${x}% ${y}%)`;
      frame.current.style.inset = `${y}% ${x}%`;
    }
    function finish() {
      if (active.current !== job) return;
      active.current = null;
      setDestination(null);
    }
    function swap() {
      if (active.current !== job || job.swapped) return;
      job.swapped = true;
      job.navigate(job.to);
    }
    // Opening is triggered by the new location committing, not a guessed delay.
    let opening;
    job.reveal = () => {
      opening = gsap.timeline({ onComplete: finish })
        .to(label.current, { opacity: 0, y: -10, duration: .17, ease: 'power2.in' }, 0)
        .to(box, { x: 0, y: 0, duration: .62, ease: 'power2.inOut', onUpdate: paint }, 0)
        .fromTo(main, { scale: 1.07, y: 26, transformOrigin: '50% 50vh' },
          { scale: 1, y: 0, duration: .69, ease: 'power3.out' }, .02);
    };
    paint();
    const closing = gsap.timeline({ onComplete: () => job.ready.then(swap) })
      .fromTo(label.current, { opacity: 0, y: job.home ? 0 : 12 },
        { opacity: 1, y: 0, duration: .23, ease: 'power2.out' }, .1)
      .to(box, { x: phone ? 10 : 24, y: phone ? 32 : 26, duration: .36,
        ease: 'power3.inOut', onUpdate: paint }, 0)
      .to(box, { y: 50, duration: .14, ease: 'power2.in', onUpdate: paint }, job.home ? .55 : .36);
    const skip = () => { swap(); finish(); };
    const timeout = window.setTimeout(skip, 3500);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', skip);
    return () => {
      clearTimeout(timeout);
      motion.removeEventListener('change', skip);
      closing.kill();
      opening?.kill();
      if (opening) gsap.set(main, { clearProps: 'transform,transformOrigin' });
    };
  }, [destination, pageRef]);

  useLayoutEffect(() => {
    const job = active.current;
    if (!job || location.key === job.from) return;
    if (job.swapped && location.pathname + location.search + location.hash === job.to) {
      job.reveal();
    } else {
      // A history action superseded the requested destination.
      active.current = null;
      setDestination(null);
    }
  }, [location]);

  if (!destination) return null;
  return (
    <div className="masked-transition-root" aria-hidden="true">
      {destination.home && (
        <div ref={label} className="masked-transition-brand">
          <img src="/pyramid-wordmark.svg" alt="" />
        </div>
      )}
      <div ref={layer} className="masked-transition-layer" />
      <div ref={frame} className="masked-transition-frame">
        {!destination.home && <span ref={label} className="masked-transition-label">{destination.title}</span>}
      </div>
    </div>
  );
}
