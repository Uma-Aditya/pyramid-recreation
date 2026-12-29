import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';

function advance(el, direction) {
  const step = el.children[1].offsetLeft - el.children[0].offsetLeft;
  el.scrollTo({
    left: (Math.round(el.scrollLeft / step) + direction) * step,
    behavior: prefersReducedMotion() ? 'instant' : 'smooth',
  });
}

export function RowControls({ row, label, onMove, autoScroll = false, suspended = false }) {
  const [edges, setEdges] = useState({ first: true, last: false });
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(prefersReducedMotion);
  const direction = useRef(1);
  useEffect(() => {
    if (!autoScroll) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(motion.matches);
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, [autoScroll]);

  useEffect(() => {
    if (!autoScroll || paused || suspended || reduced) return;
    const el = row.current;
    let timer;
    let visible = false;
    function schedule() {
      clearTimeout(timer);
      if (!visible || document.hidden || el.matches(':focus-within, :active') ||
          (window.matchMedia('(hover: hover)').matches && el.matches(':hover'))) return;
      timer = setTimeout(() => {
        if (el.scrollLeft < 2) direction.current = 1;
        else if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) direction.current = -1;
        advance(el, direction.current);
      }, 5000);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      schedule();
    }, { threshold: .5 });
    observer.observe(el);
    const events = ['pointerenter', 'pointerleave', 'pointerdown', 'pointerup', 'pointercancel', 'focusin', 'focusout', 'scroll'];
    events.forEach(event => el.addEventListener(event, schedule, { passive: true }));
    document.addEventListener('visibilitychange', schedule);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      events.forEach(event => el.removeEventListener(event, schedule));
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [row, autoScroll, paused, suspended, reduced]);
  useEffect(() => {
    const el = row.current;
    function measure() {
      const first = el.scrollLeft < 2;
      const last = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setEdges(prev => first === prev.first && last === prev.last ? prev : { first, last });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener('scroll', measure);
    measure();
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, [row]);

  function move(direction) {
    onMove?.();
    advance(row.current, direction);
  }

  return (
    <div className="row-controls">
      <button type="button" aria-label={'Previous ' + label} disabled={edges.first} onClick={() => move(-1)}>←</button>
      {autoScroll && !reduced && (
        <button type="button" aria-label={`${paused ? 'Resume' : 'Pause'} ${label} scrolling`}
          onClick={() => setPaused(value => !value)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M5 2v14l11-7z' : 'M4 3h3v12H4zm7 0h3v12h-3z'} />
          </svg>
        </button>
      )}
      <button type="button" aria-label={'Next ' + label} disabled={edges.last} onClick={() => move(1)}>→</button>
    </div>
  );
}
