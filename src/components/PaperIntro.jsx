import React, { useLayoutEffect, useRef } from 'react';
import '../styles/paper-intro.css';

export function PaperIntro({ pageRef, onRevealStart, onComplete, slow }) {
  const speed = slow ? 0.25 : 1.6;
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
    let frame, timer, done = false, revealed = false, leaving = false;
    function complete() {
      if (done) return;
      done = true;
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
        scene?.draw(node.clientWidth, node.clientHeight, time);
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
    timer = setTimeout(complete, Math.max(13000, 13000 / speed));
    // Keep the branded reveal on phones without downloading the WebGL scene.
    if (matchMedia('(max-width: 767px)').matches && !slow) {
      stage.current.classList.add('is-compact');
      start = performance.now() - 7.05 * 1000 / speed;
      frame = requestAnimationFrame(paint);
    } else import('./foldScene').then(({createFoldScene}) => {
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
  }, [onComplete,onRevealStart,pageRef,speed]);

  return (
    <div className="paper-intro" ref={stage} role="dialog" aria-label="Pyramid Innovations introduction" aria-modal="true" style={{'--turn': `${0.47 / speed}s`}}>
      <div className="paper-sheet">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="paper-mark" aria-hidden="true" />
      </div>
      <div className="paper-wipe" aria-hidden="true" />
      <button ref={skip} type="button" onClick={() => finish.current?.()} aria-label="Skip introduction">
        Skip <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
