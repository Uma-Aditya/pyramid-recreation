import React, { useState, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * React Bits–inspired interactive PhotoStack:
 * Stacks photography cards with subtle depth rotation & offset.
 * Dragging or clicking the top card cycles it to the back of the deck.
 */
export function PhotoStack({ cards = [], className = '' }) {
  const [order, setOrder] = useState(() => cards.map((_, idx) => idx));
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startRef = useRef({ x: 0, y: 0, moved: false });
  const reduced = prefersReducedMotion();

  if (!cards.length) return null;

  const sendToBack = (cardIdx) => {
    setOrder((prev) => {
      const next = prev.filter((i) => i !== cardIdx);
      return [cardIdx, ...next];
    });
  };

  const cycleNext = () => {
    const topIdx = order[order.length - 1];
    sendToBack(topIdx);
  };

  const cyclePrev = () => {
    setOrder((prev) => {
      const bottomIdx = prev[0];
      return [...prev.slice(1), bottomIdx];
    });
  };

  const handlePointerDown = (e, isTop) => {
    if (!isTop || e.button !== 0) return;
    setIsDragging(true);
    startRef.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e, isTop) => {
    if (!isTop || !isDragging) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      startRef.current.moved = true;
    }
    setDragOffset({ x: dx, y: dy });
  };

  const handlePointerUp = (cardIdx, isTop) => {
    if (!isTop) return;
    const dist = Math.hypot(dragOffset.x, dragOffset.y);
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
    if (dist > 64 || !startRef.current.moved) {
      sendToBack(cardIdx);
    }
  };

  const topCardIdx = order[order.length - 1];
  const activePosition = topCardIdx + 1;

  return (
    <div className={`rb-photostack ${className}`.trim()}>
      <div
        className="rb-photostack-deck"
        role="region"
        aria-label="Campus photography stack"
      >
        {order.map((cardIdx, stackPos) => {
          const card = cards[cardIdx];
          const depthFromTop = order.length - 1 - stackPos;
          const isTop = depthFromTop === 0;

          const baseRotate =
            depthFromTop === 0
              ? 0
              : (depthFromTop % 2 === 1 ? -1 : 1) * Math.min(8, depthFromTop * 2.4);
          const translateY = depthFromTop * 10;
          const translateX =
            depthFromTop === 0 ? 0 : (depthFromTop % 2 === 1 ? -1 : 1) * depthFromTop * 6;
          const scale = Math.max(0.84, 1 - depthFromTop * 0.045);
          const dragRotate = isTop && isDragging ? dragOffset.x * 0.06 : 0;

          const transform = isTop && isDragging
            ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${dragRotate}deg) scale(1)`
            : `translate3d(${translateX}px, ${translateY}px, 0) rotate(${baseRotate}deg) scale(${scale})`;

          return (
            <div
              key={card.src}
              className={`rb-photostack-card ${isTop ? 'is-top' : ''} ${
                isTop && isDragging ? 'is-dragging' : ''
              }`}
              style={{
                zIndex: stackPos + 1,
                transform: reduced && !isTop ? 'scale(0.95)' : transform,
                opacity: depthFromTop > 4 ? 0 : 1 - depthFromTop * 0.08,
                pointerEvents: isTop ? 'auto' : 'none',
              }}
              onPointerDown={(e) => handlePointerDown(e, isTop)}
              onPointerMove={(e) => handlePointerMove(e, isTop)}
              onPointerUp={() => handlePointerUp(cardIdx, isTop)}
              onPointerCancel={() => {
                setIsDragging(false);
                setDragOffset({ x: 0, y: 0 });
              }}
            >
              <img
                src={card.src}
                alt={card.alt}
                className="rb-photostack-img"
                draggable={false}
                loading="eager"
                decoding="async"
              />
              <div className="rb-photostack-scrim" aria-hidden="true" />
              <div className="rb-photostack-meta">
                {card.tag && <span className="rb-photostack-tag">{card.tag}</span>}
                <strong className="rb-photostack-title">{card.title}</strong>
                {card.caption && (
                  <span className="rb-photostack-caption">{card.caption}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rb-photostack-controls">
        <button
          type="button"
          className="rb-photostack-btn"
          onClick={cyclePrev}
          aria-label="Previous photo"
        >
          ←
        </button>
        <span className="rb-photostack-count">
          {String(activePosition).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="rb-photostack-btn"
          onClick={cycleNext}
          aria-label="Next photo"
        >
          →
        </button>
        <span className="rb-photostack-hint">Drag or click card</span>
      </div>
    </div>
  );
}
