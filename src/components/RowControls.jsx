import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// The middle copy is the accessible set. Its neighbours keep both ends seamless.
export function useLoopItems(row) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setReady(true);
      }
    }, { rootMargin: '600px' });
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [row]);
  return { ready, render: (items, renderItem) => (ready ? [-1, 0, 1] : [0])
    .flatMap(copy => items.map(item => renderItem(item, copy))) };
}

export function RowControls({ row, label, onMove, suspended = false, ready }) {
  const [paused, setPaused] = useState(true);
  const [reduced, setReduced] = useState(false);
  const moveRef = useRef(null);
  const blocked = useRef(false);
  const syncRef = useRef(null);

  useLayoutEffect(() => {
    blocked.current = paused || suspended;
    syncRef.current?.();
  }, [paused, suspended]);

  useEffect(() => {
    if (!ready) return;
    const el = row.current;
    const count = el.children.length / 3;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(motion.matches);
    const speed = label === 'company' ? 32 : 40;
    let span = 0, position = 0, written = 0, frame, previous, resumeAt = 0;
    let visible = false, hovering = false, touching = false;

    function write(x) {
      // Retain the fractional position even when the browser rounds scrollLeft.
      position = x;
      el.scrollLeft = x;
      written = el.scrollLeft;
    }
    function measure() {
      const progress = span ? position / span : 1;
      span = el.children[count].offsetLeft - el.children[0].offsetLeft;
      write(progress * span);
    }
    function tick(now) {
      const dt = Math.min(now - previous, 50);
      previous = now;
      if (now >= resumeAt && !hovering && !touching && !el.matches(':focus-within')) {
        let next = position + speed * dt / 1000;
        if (next >= 2 * span) next -= span;
        write(next);
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !blocked.current && !motion.matches && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function onScroll() {
      if (el.scrollLeft === written) return;
      position = el.scrollLeft;
      resumeAt = performance.now() + 1600;
      if (touching || el.matches(':focus-within')) return;
      if (position < span / 2) write(position + span);
      else if (position > span * 2) write(position - span);
    }
    moveRef.current = direction => {
      const step = span / count;
      const current = el.scrollLeft;
      const start = current < span ? current + span : current >= 2 * span ? current - span : current;
      write(start);
      resumeAt = performance.now() + 1800;
      el.scrollTo({
        left: (Math.round(start / step) + direction) * step,
        behavior: motion.matches ? 'instant' : 'smooth',
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(measure);
    const events = {
      scroll: onScroll,
      pointerenter: e => { hovering = e.pointerType === 'mouse'; },
      pointerleave: () => { hovering = false; touching = false; },
      pointerdown: () => { touching = true; },
      pointerup: () => { touching = false; },
      pointercancel: () => { touching = false; },
    };
    const updateMotion = () => { setReduced(motion.matches); sync(); };
    syncRef.current = sync;
    measure();
    observer.observe(el);
    resize.observe(el);
    Object.entries(events).forEach(([event, fn]) => el.addEventListener(event, fn, { passive: true }));
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      Object.entries(events).forEach(([event, fn]) => el.removeEventListener(event, fn));
      motion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [row, label, ready]);

  function move(direction) {
    onMove?.();
    moveRef.current?.(direction);
  }

  return (
    <div className="row-controls">
      <button type="button" aria-label={'Previous ' + label} onClick={() => move(-1)}>←</button>
      {!reduced && (
        <button type="button" aria-label={`${paused ? 'Start' : 'Pause'} ${label} scrolling`}
          onClick={() => setPaused(value => !value)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M5 2v14l11-7z' : 'M4 3h3v12H4zm7 0h3v12h-3z'} />
          </svg>
        </button>
      )}
      <button type="button" aria-label={'Next ' + label} onClick={() => move(1)}>→</button>
    </div>
  );
}
