import React, { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import './OptionWheel.css';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function wrapIndex(val, len) {
  return ((val % len) + len) % len;
}

/**
 * React Bits-inspired OptionWheel (JS + CSS).
 * Curved vertical wheel selector with smooth rAF interpolation, drag, wheel, click, and keyboard support.
 */
export function OptionWheel({
  items = [],
  value,
  defaultValue = 0,
  onChange,
  side = 'left',
  draggable = true,
  loop = false,
  blur = 1.2,
  fade = 0.65,
  fontSize = 19,
  spacing = 64,
  curve = 320,
  tilt = 11,
  smoothing = 0.14,
  className = '',
  ariaLabel = 'Select an institution',
}) {
  const reduced = prefersReducedMotion();
  const count = items.length;

  const initialIdx =
    typeof value === 'number'
      ? clamp(value, 0, Math.max(0, count - 1))
      : clamp(defaultValue, 0, Math.max(0, count - 1));

  const [activeIndex, setActiveIndex] = useState(initialIdx);

  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const targetRef = useRef(initialIdx);
  const currentRef = useRef(initialIdx);
  const rafRef = useRef(null);
  const dragRef = useRef({ active: false, startY: 0, startTarget: 0, moved: false });
  const lastNotifiedRef = useRef(initialIdx);

  const getLabel = (item) => (typeof item === 'string' ? item : item?.label ?? '');

  const commitIndex = useCallback(
    (nextIdx) => {
      if (!count) return;
      const resolved = loop ? wrapIndex(nextIdx, count) : clamp(nextIdx, 0, count - 1);
      targetRef.current = resolved;
      const rounded = Math.round(resolved);
      const finalIdx = loop ? wrapIndex(rounded, count) : clamp(rounded, 0, count - 1);
      if (finalIdx !== lastNotifiedRef.current) {
        lastNotifiedRef.current = finalIdx;
        setActiveIndex(finalIdx);
        onChange?.(items[finalIdx], finalIdx);
      }
    },
    [count, items, loop, onChange]
  );

  // Sync controlled `value` prop
  useEffect(() => {
    if (typeof value === 'number' && value !== lastNotifiedRef.current) {
      const clamped = clamp(value, 0, Math.max(0, count - 1));
      targetRef.current = clamped;
      lastNotifiedRef.current = clamped;
      setActiveIndex(clamped);
    }
  }, [value, count]);

  const applyTransforms = useCallback(() => {
    const curr = currentRef.current;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      let offset = i - curr;
      if (loop && count > 1) {
        const half = count / 2;
        if (offset > half) offset -= count;
        if (offset < -half) offset += count;
      }

      const abs = Math.abs(offset);
      const angleDeg = offset * tilt;
      const angleRad = (angleDeg * Math.PI) / 180;

      // True circular wheel arc centered to the left (convex bulge toward center-right)
      const radius = Math.max(220, curve);
      const arcX = radius * (Math.cos(angleRad) - 1);
      const x = side === 'left' ? arcX : side === 'right' ? -arcX : 0;
      const y = offset * spacing;

      const scale = Math.max(0.84, 1 - abs * 0.08);
      // Show 3 colleges at a time (center + 1 above + 1 below); fade out past |offset| >= 1.5
      let opacity = 0;
      if (abs < 1.5) {
        opacity = abs <= 1 ? 1 - abs * (fade * 0.72) : (1 - (abs - 1) / 0.5) * (1 - fade * 0.72);
      }
      opacity = Math.max(0, Math.min(1, opacity));

      const itemBlur =
        reduced || abs < 0.35 ? 0 : Math.min(blur, (abs - 0.35) * (blur * 0.7));
      const rotZ = side === 'left' ? angleDeg : side === 'right' ? -angleDeg : 0;

      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = opacity <= 0.02 ? 'hidden' : 'visible';
      el.style.pointerEvents = opacity <= 0.05 ? 'none' : 'auto';
      el.style.filter = itemBlur > 0.05 ? `blur(${itemBlur.toFixed(2)}px)` : 'none';
      el.style.zIndex = String(Math.round(50 - abs * 10));
    });
  }, [blur, count, curve, fade, loop, reduced, side, spacing, tilt]);

  useEffect(() => {
    if (reduced) {
      currentRef.current = targetRef.current;
      applyTransforms();
      return undefined;
    }

    let running = true;
    const step = () => {
      if (!running) return;
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) < 0.001) {
        currentRef.current = targetRef.current;
      } else {
        currentRef.current += diff * smoothing;
      }
      applyTransforms();
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [applyTransforms, reduced, smoothing]);

  // Wheel / trackpad support (non-blocking at boundaries when loop=false)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !count) return undefined;

    let wheelAccum = 0;
    const onWheel = (e) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!loop) {
        if (delta < 0 && targetRef.current <= 0) return;
        if (delta > 0 && targetRef.current >= count - 1) return;
      }
      e.preventDefault();
      wheelAccum += delta;
      if (Math.abs(wheelAccum) >= 34) {
        const dir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        commitIndex(Math.round(targetRef.current) + dir);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [commitIndex, count, loop]);

  const handlePointerDown = (e) => {
    if (!draggable || e.button !== 0) return;
    dragRef.current = {
      active: true,
      startY: e.clientY,
      startTarget: targetRef.current,
      moved: false,
      captured: false,
      pointerId: e.pointerId,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dy) > 4) {
      dragRef.current.moved = true;
      if (!dragRef.current.captured) {
        dragRef.current.captured = true;
        e.currentTarget.setPointerCapture?.(dragRef.current.pointerId);
      }
    }
    if (!dragRef.current.moved) return;
    const rawNext = dragRef.current.startTarget - dy / spacing;
    targetRef.current = loop ? rawNext : clamp(rawNext, 0, count - 1);
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    const wasCaptured = dragRef.current.captured;
    const pointerId = dragRef.current.pointerId;
    dragRef.current.active = false;
    dragRef.current.captured = false;
    if (wasCaptured) {
      e.currentTarget.releasePointerCapture?.(pointerId);
    }
    if (wasMoved) {
      commitIndex(Math.round(targetRef.current));
    }
  };

  const handleKeyDown = (e) => {
    if (!count) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      commitIndex(activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      commitIndex(activeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitIndex(count - 1);
    }
  };

  return (
    <div
      ref={containerRef}
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-activedescendant={`option-wheel-item-${activeIndex}`}
      className={`rb-option-wheel is-side-${side} ${className}`}
      style={{ '--wheel-font-size': `${fontSize}px` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      <div className="rb-option-wheel-stage">
        {items.map((item, idx) => {
          const isSelected = activeIndex === idx;
          return (
            <button
              key={getLabel(item) + idx}
              id={`option-wheel-item-${idx}`}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="option"
              aria-selected={isSelected}
              tabIndex={-1}
              className={`rb-option-wheel-item ${isSelected ? 'is-selected' : ''}`}
              onClick={() => {
                if (!dragRef.current.moved) {
                  commitIndex(idx);
                }
              }}
            >
              <span className="rb-option-wheel-label">{getLabel(item)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
