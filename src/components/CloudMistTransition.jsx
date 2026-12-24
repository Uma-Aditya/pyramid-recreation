import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';

/**
 * Single configuration object for the scroll-triggered cloud mist transition.
 * Tweak duration, colours, density, resolution, and drift speed here.
 */
export const CLOUD_CONFIG = {
  duration: 0.75, // Total automatic playback duration (seconds) once triggered
  reverseDurationScale: 1.0, // Matching brisk reverse duration
  cooldownMs: 180, // Prevents immediate re-trigger from trailing inertial scroll
  mobileBreakpoint: 768,
  resolutionScale: 0.5, // Half resolution, smoothly upscaled for 60fps soft mist
  driftSpeed: 0.045, // Slight constant drift even when scrolling pauses
  density: 1.22, // Guarantees 100% opaque coverage during 0.50-0.60 swap window
  layersDesktop: 3,
  layersMobile: 2,
  colors: {
    base: [0.910, 0.902, 0.859], // #E8E6DB background tint
    warm: [0.953, 0.937, 0.894], // #F3EFE4 warm off-white mist crest (no pure white)
    sage: [0.761, 0.808, 0.749], // #C2CEBF faint sage shadow
  },
  timeline: {
    startProgress: 0.13,
    holdEnd: 0.15,
    enterEnd: 0.50,
    swapPoint: 0.55,
    coverEnd: 0.60,
    partEnd: 0.90,
    endProgress: 0.93,
  },
};

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying vec2 v_uv;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_progress;
  uniform float u_density;
  uniform float u_layers;
  uniform vec3 u_colorBase;
  uniform vec3 u_colorWarm;
  uniform vec3 u_colorSage;

  // Hash helpers (non-repeating, smooth, zero tiling)
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // 4-octave fractal Brownian motion for soft organic mist billows
  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      val += amp * valueNoise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return val;
  }

  // Computes organic cloud density for a single depth layer
  float mistLayer(vec2 uv, float aspect, float t, float speed, float scale, float seed) {
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * scale + vec2(seed, seed * 0.73);
    vec2 drift = vec2(t * speed, t * speed * 0.28);
    vec2 warp = vec2(
      fbm(p + drift * 0.65),
      fbm(p + vec2(5.2, 1.3) - drift * 0.45)
    );
    return fbm(p + warp * 0.95 + drift);
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(1.0, u_resolution.y);

    // Phase envelopes tied strictly to scroll progress (0.0 -> 1.0)
    float enterP = smoothstep(0.15, 0.50, u_progress);
    float coverP = smoothstep(0.46, 0.52, u_progress) * (1.0 - smoothstep(0.58, 0.64, u_progress));
    float partP  = smoothstep(0.60, 0.90, u_progress);

    // Fast early exit when clouds are completely off-screen
    if (u_progress <= 0.13 || u_progress >= 0.92) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Layered fBm parallax (3 layers desktop, 2 layers mobile)
    float n1 = mistLayer(uv, aspect, u_time, 0.58, 2.35, 1.7);
    float n2 = mistLayer(uv + vec2(0.0, 0.04 * (1.0 - partP)), aspect, u_time, 1.00, 3.35, 6.4);
    float n3 = 0.0;
    float mist = 0.0;

    if (u_layers > 2.5) {
      n3 = mistLayer(uv - vec2(0.03 * enterP, 0.0), aspect, u_time, 1.48, 4.65, 13.1);
      mist = n1 * 0.46 + n2 * 0.34 + n3 * 0.20;
    } else {
      mist = n1 * 0.58 + n2 * 0.42;
    }

    // Feathered entering mask (strictly edge0 < edge1 for WebGL spec compliance):
    // clouds sweep in from bottom and both sides toward the center
    float sideDist = abs(uv.x - 0.5) * 2.0;          // 0 at center, 1 at edges
    float bottomWeight = 1.0 - uv.y;                  // 1 at bottom, 0 at top
    float enterEdge = max(sideDist * 0.92, bottomWeight * 1.12);
    float enterField = enterEdge + (mist - 0.42) * 0.95;
    float enterLo = 0.86 - enterP * 1.92;
    float enterHi = 1.38 - enterP * 1.92;
    float enterAlpha = smoothstep(enterLo, enterHi, enterField);

    // Feathered parting mask (strictly edge0 < edge1):
    // clouds clear outward from the center and upward, revealing the next section
    float partCenter = length(vec2((uv.x - 0.5) * 1.12, (uv.y - 0.34) * 0.92));
    float partField = (1.0 - partCenter) + (1.0 - uv.y) * 0.18 + (mist - 0.46) * 0.88;
    float partLo = 0.88 - partP * 1.76;
    float partHi = 1.42 - partP * 1.76;
    float partAlpha = 1.0 - smoothstep(partLo, partHi, partField);

    // Blend enter -> solid peak cover -> part seamlessly
    float alpha = u_progress < 0.55 ? enterAlpha : partAlpha;
    alpha = clamp(alpha * u_density, 0.0, 1.0);

    // Guarantee 100% solid coverage across the entire viewport during 0.50-0.60 swap
    alpha = max(alpha, smoothstep(0.49, 0.515, u_progress) * (1.0 - smoothstep(0.585, 0.61, u_progress)));
    alpha = max(alpha, coverP * 0.98);

    // Soft end taper so 0.90+ dissolves completely with zero hard edge
    float edgeFadeOut = 1.0 - smoothstep(0.84, 0.91, u_progress);
    float edgeFadeIn = smoothstep(0.14, 0.19, u_progress);
    alpha *= edgeFadeIn * edgeFadeOut;

    // Colour shading: warm off-white crests, #E8E6DB mid-mist, faint sage undersides
    float crest = smoothstep(0.36, 0.74, mist + n2 * 0.14);
    float shadow = smoothstep(0.28, 0.62, (1.0 - uv.y) * 0.55 + (1.0 - n1) * 0.55);

    vec3 col = mix(u_colorBase, u_colorWarm, crest);
    col = mix(col, u_colorSage, shadow * 0.34);

    // Subtle micro-dither to prevent 8-bit gradient banding
    float dither = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) * (1.4 / 255.0);
    col = clamp(col + dither, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function CloudMistTransition({ firstSection, secondSection, secondId }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const firstRef = useRef(null);
  const secondRef = useRef(null);
  const progressRef = useRef(0);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      setFallbackMode(true);
      return undefined;
    }

    const wrapEl = wrapRef.current;
    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    const firstEl = firstRef.current;
    const secondEl = secondRef.current;
    if (!wrapEl || !stageEl || !canvasEl || !firstEl || !secondEl) return undefined;

    // Initialize plain WebGL context (no Three.js)
    const gl =
      canvasEl.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: false }) ||
      canvasEl.getContext('experimental-webgl', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: false });

    if (!gl) {
      setFallbackMode(true);
      return undefined;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallbackMode(true);
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallbackMode(true);
      return undefined;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallbackMode(true);
      return undefined;
    }

    gl.useProgram(program);

    // Fullscreen quad
    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uProgress = gl.getUniformLocation(program, 'u_progress');
    const uDensity = gl.getUniformLocation(program, 'u_density');
    const uLayers = gl.getUniformLocation(program, 'u_layers');
    const uColorBase = gl.getUniformLocation(program, 'u_colorBase');
    const uColorWarm = gl.getUniformLocation(program, 'u_colorWarm');
    const uColorSage = gl.getUniformLocation(program, 'u_colorSage');

    gl.uniform1f(uDensity, CLOUD_CONFIG.density);
    gl.uniform3fv(uColorBase, CLOUD_CONFIG.colors.base);
    gl.uniform3fv(uColorWarm, CLOUD_CONFIG.colors.warm);
    gl.uniform3fv(uColorSage, CLOUD_CONFIG.colors.sage);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let layerCount =
      window.innerWidth < CLOUD_CONFIG.mobileBreakpoint
        ? CLOUD_CONFIG.layersMobile
        : CLOUD_CONFIG.layersDesktop;

    const resizeCanvas = () => {
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * CLOUD_CONFIG.resolutionScale));
      const h = Math.max(1, Math.round(rect.height * CLOUD_CONFIG.resolutionScale));
      if (canvasEl.width !== w || canvasEl.height !== h) {
        canvasEl.width = w;
        canvasEl.height = h;
      }
      layerCount =
        window.innerWidth < CLOUD_CONFIG.mobileBreakpoint
          ? CLOUD_CONFIG.layersMobile
          : CLOUD_CONFIG.layersDesktop;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
      gl.uniform1f(uLayers, layerCount);
    };

    resizeCanvas();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
    if (ro) ro.observe(stageEl);
    window.addEventListener('resize', resizeCanvas);

    // Pause render loop when off-screen unless actively animating
    let isInView = false;
    let isAnimating = false;
    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (now) => {
      rafId = 0;
      if ((!isInView && !isAnimating) || document.hidden) return;

      const elapsed = (now - startTime) * 0.001 * CLOUD_CONFIG.driftSpeed;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uProgress, progressRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && (isInView || isAnimating) && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        if (isInView) startLoop();
        else if (!isAnimating) stopLoop();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(wrapEl);

    // Single-scroll pinned timeline: plays automatically from start to finish in one viewport
    const { startProgress, enterEnd, swapPoint, partEnd, endProgress } = CLOUD_CONFIG.timeline;
    const span = endProgress - startProgress;
    const dur = CLOUD_CONFIG.duration;
    const toTime = (p) => ((p - startProgress) / span) * dur;

    let phase = 'first'; // 'first' | 'to-second' | 'second' | 'to-first'
    let activeLockY = 0;
    let lastScrollY = window.scrollY;
    let cooldownUntil = 0;
    let touchStartY = 0;

    const applyPaneSwap = (p) => {
      progressRef.current = p;
      if (p < swapPoint) {
        firstEl.style.visibility = 'visible';
        firstEl.style.pointerEvents = p < 0.48 ? 'auto' : 'none';
        secondEl.style.visibility = 'hidden';
        secondEl.style.pointerEvents = 'none';
      } else {
        firstEl.style.visibility = 'hidden';
        firstEl.style.pointerEvents = 'none';
        secondEl.style.visibility = 'visible';
        secondEl.style.pointerEvents = p > 0.62 ? 'auto' : 'none';
      }
    };

    const setToFirstInstant = () => {
      phase = 'first';
      progressRef.current = 0;
      gsap.set(firstEl, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        pointerEvents: 'auto',
        transformOrigin: 'center center',
      });
      gsap.set(secondEl, {
        autoAlpha: 0,
        y: 40,
        pointerEvents: 'none',
      });
      firstEl.style.visibility = 'visible';
      secondEl.style.visibility = 'hidden';
    };

    const setToSecondInstant = () => {
      phase = 'second';
      progressRef.current = 1;
      gsap.set(firstEl, {
        autoAlpha: 0,
        y: -60,
        scale: 0.97,
        pointerEvents: 'none',
        transformOrigin: 'center center',
      });
      gsap.set(secondEl, {
        autoAlpha: 1,
        y: 0,
        pointerEvents: 'auto',
      });
      firstEl.style.visibility = 'hidden';
      secondEl.style.visibility = 'visible';
    };

    const pinStage = (lockY) => {
      const h = stageEl.offsetHeight;
      wrapEl.style.height = `${h}px`;
      stageEl.style.height = `${h}px`;
      stageEl.classList.add('is-pinned');
      activeLockY = lockY;
      lastScrollY = lockY;
      window.scrollTo({ top: lockY, behavior: 'auto' });
    };

    const unpinStage = (lockY) => {
      stageEl.classList.remove('is-pinned');
      stageEl.style.height = '';
      wrapEl.style.height = '';
      lastScrollY = lockY;
      window.scrollTo({ top: lockY, behavior: 'auto' });
    };

    const proxy = { p: startProgress };
    let tl = null;

    const ctx = gsap.context(() => {
      setToFirstInstant();

      tl = gsap.timeline({
        paused: true,
        onUpdate: () => {
          applyPaneSwap(proxy.p);
        },
        onComplete: () => {
          isAnimating = false;
          setToSecondInstant();
          unpinStage(activeLockY);
          cooldownUntil = performance.now() + CLOUD_CONFIG.cooldownMs;
          if (!isInView) stopLoop();
        },
        onReverseComplete: () => {
          isAnimating = false;
          setToFirstInstant();
          unpinStage(activeLockY);
          cooldownUntil = performance.now() + CLOUD_CONFIG.cooldownMs;
          if (!isInView) stopLoop();
        },
      });

      // Drive shader progress cleanly from startProgress -> endProgress
      tl.fromTo(
        proxy,
        { p: startProgress },
        { p: endProgress, duration: dur, ease: 'none' },
        0
      );

      // Enter: First section drifts up 60px, fades out, and scales to 0.97
      tl.fromTo(
        firstEl,
        { y: 0, opacity: 1, scale: 1 },
        {
          y: -60,
          opacity: 0,
          scale: 0.97,
          duration: toTime(enterEnd),
          ease: 'power2.inOut',
        },
        0
      );

      // Part: Second section fades in and rises gently 40px into place
      tl.fromTo(
        secondEl,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: toTime(partEnd) - toTime(0.60),
          ease: 'power2.out',
        },
        toTime(0.60)
      );
    }, wrapRef);

    const playForward = (lockY) => {
      if (isAnimating || phase !== 'first' || !tl) return;
      phase = 'to-second';
      isAnimating = true;
      pinStage(lockY);
      startLoop();
      tl.timeScale(1).play(0);
    };

    const playReverse = (lockY) => {
      if (isAnimating || phase !== 'second' || !tl) return;
      phase = 'to-first';
      isAnimating = true;
      pinStage(lockY);
      startLoop();
      tl.timeScale(CLOUD_CONFIG.reverseDurationScale).reverse(dur);
    };

    // If page initially loads scrolled past the transition, start in second state
    const initRect = wrapEl.getBoundingClientRect();
    if (initRect.bottom <= 0) {
      setToSecondInstant();
      tl?.progress(1);
    }

    const onScroll = () => {
      const currentY = window.scrollY;
      if (isAnimating) {
        if (Math.abs(currentY - activeLockY) > 0.5) {
          window.scrollTo({ top: activeLockY, behavior: 'auto' });
        }
        lastScrollY = activeLockY;
        return;
      }

      const scrollingDown = currentY > lastScrollY;
      const scrollingUp = currentY < lastScrollY;
      lastScrollY = currentY;

      const rect = wrapEl.getBoundingClientRect();
      const lockY = Math.round(currentY + rect.top);

      if (phase === 'first') {
        if (scrollingDown && rect.top <= 0 && rect.bottom > 0) {
          playForward(lockY);
        } else if (rect.bottom <= 0) {
          setToSecondInstant();
          tl?.progress(1);
        }
      } else if (phase === 'second' && performance.now() >= cooldownUntil) {
        if (scrollingUp && rect.top >= 0 && rect.top < window.innerHeight * 0.6) {
          playReverse(lockY);
        }
      }
    };

    const onWheel = (e) => {
      if (isAnimating) {
        e.preventDefault();
        return;
      }
      const rect = wrapEl.getBoundingClientRect();
      if (Math.abs(rect.top) > 2) return;

      const lockY = Math.round(window.scrollY + rect.top);
      if (phase === 'first' && e.deltaY > 0) {
        e.preventDefault();
        playForward(lockY);
      } else if (phase === 'second' && e.deltaY < 0 && performance.now() >= cooldownUntil) {
        e.preventDefault();
        playReverse(lockY);
      }
    };

    const onTouchStart = (e) => {
      if (e.touches && e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e) => {
      if (isAnimating) {
        e.preventDefault();
        return;
      }
      if (!e.touches || e.touches.length === 0) return;

      const rect = wrapEl.getBoundingClientRect();
      if (Math.abs(rect.top) > 2) return;

      const deltaY = touchStartY - e.touches[0].clientY;
      const lockY = Math.round(window.scrollY + rect.top);

      if (phase === 'first' && deltaY > 6) {
        e.preventDefault();
        playForward(lockY);
      } else if (phase === 'second' && deltaY < -6 && performance.now() >= cooldownUntil) {
        e.preventDefault();
        playReverse(lockY);
      }
    };

    const SCROLL_KEYS = new Set([
      'ArrowDown',
      'ArrowUp',
      'PageDown',
      'PageUp',
      'Space',
      ' ',
      'Home',
      'End',
    ]);
    const onKeyDown = (e) => {
      if (isAnimating && (SCROLL_KEYS.has(e.key) || SCROLL_KEYS.has(e.code))) {
        e.preventDefault();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown, { passive: false });

    // Handle direct anchor links targeting secondId so it lands fully revealed
    const scrollToSecondAnchor = () => {
      if (!secondId || window.location.hash !== `#${secondId}`) return;
      isAnimating = false;
      stageEl.classList.remove('is-pinned');
      stageEl.style.height = '';
      wrapEl.style.height = '';
      setToSecondInstant();
      tl?.progress(1);
      const targetY = Math.round(window.scrollY + wrapEl.getBoundingClientRect().top);
      lastScrollY = targetY;
      window.scrollTo({ top: targetY, behavior: 'auto' });
    };
    window.addEventListener('hashchange', scrollToSecondAnchor);
    if (secondId && window.location.hash === `#${secondId}`) {
      requestAnimationFrame(scrollToSecondAnchor);
    }

    return () => {
      stopLoop();
      io.disconnect();
      if (ro) ro.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', scrollToSecondAnchor);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stageEl.classList.remove('is-pinned');
      stageEl.style.height = '';
      wrapEl.style.height = '';
      ctx.revert();
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [secondId]);

  // Fallback for prefers-reduced-motion or no WebGL: simple crossfade, no pinning
  if (fallbackMode) {
    return (
      <div className="cloud-mist-fallback">
        <div className="cloud-mist-fallback-pane">{firstSection}</div>
        <div id={secondId} className="cloud-mist-fallback-pane cloud-mist-fallback-in">
          {secondSection}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="cloud-mist-track">
      <div ref={stageRef} className="cloud-mist-stage">
        <div ref={firstRef} className="cloud-mist-pane cloud-mist-pane-first">
          {firstSection}
        </div>
        <div
          id={secondId}
          ref={secondRef}
          className="cloud-mist-pane cloud-mist-pane-second"
        >
          {secondSection}
        </div>
        <canvas
          ref={canvasRef}
          className="cloud-mist-canvas"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
