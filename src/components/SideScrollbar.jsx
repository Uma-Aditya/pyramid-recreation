import { useEffect, useRef } from 'react';

// Animate a visual thumb independently of the document's scroll position.
export function SideScrollbar() {
  const rail = useRef(null);
  const thumb = useRef(null);

  useEffect(() => {
    const track = rail.current;
    const handle = thumb.current;
    const root = document.documentElement;
    let range, travel, height, offset;
    let grab = null;

    function sync() {
      offset = range ? travel * Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      handle.style.transform = 'translateY(' + offset + 'px)';
    }

    function measure() {
      const length = track.clientHeight;
      range = Math.max(0, root.scrollHeight - root.clientHeight);
      height = Math.min(length, Math.max(44, length * root.clientHeight / root.scrollHeight));
      travel = length - height;
      track.style.visibility = range && travel ? 'visible' : 'hidden';
      handle.style.height = height + 'px';
      sync();
    }

    function move(event) {
      if (grab === null || !track.hasPointerCapture(event.pointerId) || !travel) return;
      const y = event.clientY - track.getBoundingClientRect().top - grab;
      window.scrollTo({ top: range * Math.max(0, Math.min(1, y / travel)), behavior: 'instant' });
    }

    function start(event) {
      if (event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      track.setPointerCapture(event.pointerId);
      const y = event.clientY - track.getBoundingClientRect().top - offset;
      grab = y >= 0 && y <= height ? y : height / 2;
      move(event);
    }

    function end() {
      grab = null;
    }

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(track);
    measure();
    window.addEventListener('scroll', sync, { passive: true });
    track.addEventListener('pointerdown', start);
    track.addEventListener('pointermove', move);
    track.addEventListener('lostpointercapture', end);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', sync);
      track.removeEventListener('pointerdown', start);
      track.removeEventListener('pointermove', move);
      track.removeEventListener('lostpointercapture', end);
    };
  }, []);

  return (
    <div className="side-scroll" ref={rail} aria-hidden="true">
      <div className="side-scroll-thumb" ref={thumb} />
    </div>
  );
}
