import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';

export function RowControls({ row, label, onMove }) {
  const [edges, setEdges] = useState({ first: true, last: false });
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
    const el = row.current;
    const step = el.children[1].offsetLeft - el.children[0].offsetLeft;
    el.scrollTo({
      left: (Math.round(el.scrollLeft / step) + direction) * step,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  }

  return (
    <div className="row-controls">
      <button type="button" aria-label={'Previous ' + label} disabled={edges.first} onClick={() => move(-1)}>←</button>
      <button type="button" aria-label={'Next ' + label} disabled={edges.last} onClick={() => move(1)}>→</button>
    </div>
  );
}
