import React, { useLayoutEffect, useRef } from 'react';
import '../styles/paper-intro.css';

export function PaperIntro({ pageRef, onRevealStart, onComplete, slow }) {
  const canvas = useRef(null);
  const skip = useRef(null);
  const stage = useRef(null);
  const finish = useRef(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const page = pageRef.current;
    const previous = document.activeElement;
    const overflow = root.style.overflow;
    const inert = page.inert;
    const node = canvas.current;
    let scene;
    const speed = slow ? 0.25 : 1;
    let frame, timer, done = false, revealed = false, leaving = false;
    function complete() {
      if (done) return;
      done = true;
      try { sessionStorage.setItem('paper-intro-seen','1'); } catch {}
      onComplete();
    }
    finish.current = complete;
    const escape = (event) => { if (event.key === 'Escape') complete(); };
    let start;
    function paint(now) {
      if (done) return;
      try {
        if (start === undefined) start = now;
        const time = (now-start)*speed/1000;
        const w = node.clientWidth, h = node.clientHeight;
        scene.draw(w,h,time);
        if (time >= 8.10 && !revealed) {
          revealed = true;
          stage.current.classList.add('is-opening');
        }
        if (time >= 8.58 && !leaving) {
          leaving = true;
          stage.current.classList.add('is-leaving');
          onRevealStart();
        }
        if (time >= 9.08) complete();
        else frame = requestAnimationFrame(paint);
      } catch (error) {
        console.error('Paper intro skipped',error);
        complete();
      }
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      complete();
      return;
    }
    node.addEventListener('webglcontextlost',complete);
    window.scrollTo(0,0);
    root.style.overflow = 'hidden';
    page.inert = true;
    skip.current.focus({preventScroll:true});
    window.addEventListener('keydown',escape);
    timer = setTimeout(complete,13000/speed);
    import('./foldScene').then(({createFoldScene}) => {
      if (done) return;
      scene = createFoldScene(node);
      frame = requestAnimationFrame(paint);
    }).catch(error => {
      console.warn('3D intro unavailable', error);
      complete();
    });
    return () => {
      done = true;
      node.removeEventListener('webglcontextlost',complete);
      scene?.dispose();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown',escape);
      root.style.overflow = overflow;
      page.inert = inert;
      previous?.focus({preventScroll:true});
    };
  }, [onComplete,onRevealStart,pageRef,slow]);

  return (
    <div className="paper-intro" ref={stage} role="dialog" aria-label="Pyramid Innovations introduction" aria-modal="true" style={{'--turn': slow ? '1.88s' : '0.47s'}}>
      <div className="paper-sheet">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="paper-wipe" aria-hidden="true" />
      <button ref={skip} type="button" onClick={() => finish.current?.()} aria-label="Skip introduction">
        Skip <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
