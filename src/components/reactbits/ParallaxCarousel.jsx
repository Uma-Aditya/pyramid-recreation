import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * Infinite Auto-Scrolling & Draggable Parallax Carousel:
 * Slowly auto-scrolls continuously in an infinite loop, pauses on hover/focus
 * or manual toggle, supports pointer drag, and applies counter-moving inner image parallax.
 */
export function ParallaxCarousel({ items = [], speed = 0.45, className = '' }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);

  const offsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const pausedRef = useRef(false);

  pausedRef.current = paused;

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || !items.length) return;

    const reduced = prefersReducedMotion();
    let rafId = null;

    const getHalfWidth = () => {
      // Track contains 2 identical groups for seamless infinite wrapping
      return track.scrollWidth / 2 || 1;
    };

    const applyParallax = (x) => {
      const vw = viewport.clientWidth || 1;
      const imgs = track.querySelectorAll('.rb-pcarousel-img');
      const slides = track.querySelectorAll('.rb-pcarousel-slide');
      slides.forEach((slide, i) => {
        const img = imgs[i];
        if (!img) return;
        const slideCenter = slide.offsetLeft + slide.offsetWidth * 0.5 - x;
        const normalized = (slideCenter - vw * 0.5) / vw;
        const shift = Math.max(-14, Math.min(14, -normalized * 14));
        img.style.transform = reduced
          ? 'none'
          : `scale(1.14) translate3d(${shift.toFixed(2)}%, 0, 0)`;
      });
    };

    const tick = () => {
      const half = getHalfWidth();

      if (!reduced && !pausedRef.current && !isDraggingRef.current && !isHoveredRef.current && !document.hidden) {
        offsetRef.current += speed;
      }

      // Wrap seamlessly in both directions
      if (offsetRef.current >= half) {
        offsetRef.current -= half;
      } else if (offsetRef.current < 0) {
        offsetRef.current += half;
      }

      track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
      applyParallax(offsetRef.current);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [items.length, speed]);

  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startOffsetRef.current = offsetRef.current;
    viewportRef.current?.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    offsetRef.current = startOffsetRef.current - dx;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      className={`rb-pcarousel ${className}`.trim()}
      role="region"
      aria-label="Founder and Campus Moments Carousel"
    >
      <div className="rb-pcarousel-header-actions">
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="rb-pcarousel-toggle"
        >
          {paused ? 'Resume slideshow' : 'Pause slideshow'}
        </button>
      </div>

      <div
        ref={viewportRef}
        className="rb-pcarousel-viewport"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onFocus={() => {
          isHoveredRef.current = true;
        }}
        onBlur={() => {
          isHoveredRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div ref={trackRef} className="rb-pcarousel-track">
          {/* Group 1 (accessible) */}
          {items.map((item) => (
            <figure key={item.title} className="rb-pcarousel-slide">
              <div className="rb-pcarousel-media">
                <img
                  src={item.src}
                  style={{ objectPosition: item.position }}
                  alt={item.alt}
                  width="1200"
                  height="750"
                  draggable={false}
                  loading="lazy"
                  className="rb-pcarousel-img"
                />
              </div>
              <figcaption className="rb-pcarousel-caption">
                <strong className="rb-pcarousel-title">{item.title}</strong>
                <span className="rb-pcarousel-sub">{item.caption}</span>
              </figcaption>
            </figure>
          ))}

          {/* Group 2 (seamless loop clone, hidden from screen readers) */}
          {items.map((item) => (
            <figure
              key={`${item.title}-clone`}
              aria-hidden="true"
              className="rb-pcarousel-slide"
            >
              <div className="rb-pcarousel-media">
                <img
                  src={item.src}
                  style={{ objectPosition: item.position }}
                  alt=""
                  width="1200"
                  height="750"
                  draggable={false}
                  loading="lazy"
                  className="rb-pcarousel-img"
                />
              </div>
              <figcaption className="rb-pcarousel-caption">
                <strong className="rb-pcarousel-title">{item.title}</strong>
                <span className="rb-pcarousel-sub">{item.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
