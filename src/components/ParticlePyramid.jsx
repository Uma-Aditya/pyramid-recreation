import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

/**
 * 3D Dot & Particle Pyramid:
 * Renders a rotating 3D dot-matrix pyramid with orbiting particles on canvas.
 * Enlarges, disperses, and fades out smoothly as the user scrolls down the hero.
 */
export function ParticlePyramid({ className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let angleY = 0.45;
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;

    // Build dense 3D pyramid dot lattice + ambient floating particles
    const dots = [];
    const tiers = 18;
    const pyramidHeight = 1.72;
    const baseHalf = 1.18;

    for (let t = 0; t <= tiers; t++) {
      const progress = t / tiers; // 0 = apex, 1 = base
      const y = (progress - 0.5) * pyramidHeight;
      const half = progress * baseHalf;

      if (t === 0) {
        dots.push({
          x: 0,
          y,
          z: 0,
          size: 4,
          color: '#E2B04A',
          alpha: 1,
          driftX: 0,
          driftY: -0.6,
          driftZ: 0,
          isApex: true,
        });
        continue;
      }

      const steps = Math.max(3, t + 2);
      // Perimeter points along the 4 edges of each square tier
      for (let side = 0; side < 4; side++) {
        for (let s = 0; s < steps; s++) {
          const u = s / steps;
          let x = 0;
          let z = 0;
          if (side === 0) {
            x = -half + u * 2 * half;
            z = -half;
          } else if (side === 1) {
            x = half;
            z = -half + u * 2 * half;
          } else if (side === 2) {
            x = half - u * 2 * half;
            z = half;
          } else {
            x = -half;
            z = half - u * 2 * half;
          }

          const isCorner = s === 0;
          const isUpper = progress < 0.25;
          dots.push({
            x,
            y,
            z,
            size: isCorner ? 2.5 : 1.7,
            color: isUpper ? '#E2B04A' : isCorner ? '#244231' : '#44795b',
            alpha: isCorner ? 0.95 : 0.72,
            driftX: x * 1.15 + (Math.random() - 0.5) * 0.5,
            driftY: (Math.random() - 0.5) * 0.9,
            driftZ: z * 1.15 + (Math.random() - 0.5) * 0.5,
          });
        }
      }
    }

    // Add ambient orbiting particles around the pyramid
    const ambientCount = 95;
    for (let i = 0; i < ambientCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 0.7 + Math.random() * 0.95;
      const y = (Math.random() - 0.5) * 1.7;
      dots.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        size: 1.1 + Math.random() * 1.4,
        color: i % 5 === 0 ? '#E2B04A' : '#44795b',
        alpha: 0.3 + Math.random() * 0.35,
        driftX: Math.cos(theta) * 1.6,
        driftY: (Math.random() - 0.5) * 1.4,
        driftZ: Math.sin(theta) * 1.6,
        phase: Math.random() * Math.PI * 2,
        isAmbient: true,
      });
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Scroll-triggered enlarge + disperse + fade away
    let scrollTriggerInstance = null;
    if (!reduced) {
      const heroSection = wrap.closest('.home-hero') || wrap;
      scrollTriggerInstance = ScrollTrigger.create({
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          const p = self.progress;
          const scale = 1 + p * 0.48;
          const opacity = Math.max(0, 1 - p * 1.35);
          wrap.style.transform = `scale(${scale.toFixed(4)})`;
          wrap.style.opacity = opacity.toFixed(4);
        },
      });
    }

    const handlePointerMove = (e) => {
      if (reduced) return;
      const rect = wrap.getBoundingClientRect();
      targetPointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.35;
      targetPointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.25;
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };

    wrap.addEventListener('pointermove', handlePointerMove, { passive: true });
    wrap.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const renderFrame = (time = 0) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduced) {
        angleY += 0.0048;
        pointerX += (targetPointerX - pointerX) * 0.06;
        pointerY += (targetPointerY - pointerY) * 0.06;
      }

      const scrollP = scrollProgressRef.current;
      const tiltX = 0.28 + pointerY;
      const rotY = angleY + pointerX;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      const cx = width * 0.5;
      const cy = height * 0.52;
      const baseScale = Math.min(width, height) * 0.38;
      const fov = 4.2;

      const projected = [];
      const tSec = time * 0.001;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let px = d.x + d.driftX * scrollP * 0.85;
        let py = d.y + d.driftY * scrollP * 0.85;
        let pz = d.z + d.driftZ * scrollP * 0.85;

        if (d.isAmbient && !reduced) {
          py += Math.sin(tSec * 1.4 + d.phase) * 0.06;
        }

        // Rotate Y
        const rx = px * cosY - pz * sinY;
        const rz = px * sinY + pz * cosY;
        // Rotate X
        const ry = py * cosX - rz * sinX;
        const fz = py * sinX + rz * cosX;

        const perspective = fov / (fov + fz + 1.8);
        const sx = cx + rx * baseScale * perspective;
        const sy = cy + ry * baseScale * perspective;
        const depthAlpha = Math.max(0.18, Math.min(1, (1.8 - fz) * 0.45));

        projected.push({
          sx,
          sy,
          fz,
          r: d.size * perspective,
          color: d.color,
          alpha: d.alpha * depthAlpha,
        });
      }

      // Painter's algorithm back-to-front
      projected.sort((a, b) => b.fz - a.fz);

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.6, p.r), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (time) => {
      if (isVisible && !document.hidden) {
        renderFrame(time);
      }
      if (!reduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    if (reduced) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      if (scrollTriggerInstance) scrollTriggerInstance.kill();
      wrap.removeEventListener('pointermove', handlePointerMove);
      wrap.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`particle-pyramid-wrap ${className}`.trim()}
    >
      <canvas ref={canvasRef} className="particle-pyramid-canvas" />
    </div>
  );
}
