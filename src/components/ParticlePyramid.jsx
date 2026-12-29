import { HeroSketches } from './HeroSketches';
import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../lib/motion';

const VERTEX_SHADER = `
  attribute float lvl, size, seed, band, free;
  uniform float uP, uTime, uTapT, uAspect, uScale, uEdgeScale;
  uniform vec2 uMouse, uTap;
  varying vec3 vC;
  varying float vA;

  void main() {
    // Each unit of progress fills one tier, leaving the edges in place.
    float edge = step(2.5, free);
    float heightInTier = clamp(lvl * 5. - band, 0., 1.);
    float start = .66 * heightInTier + .12 * seed;
    // Show the lattice at rest, then reveal the interior one tier at a time.
    float preview = (1. - step(.5, free)) * (1. - smoothstep(0., .9, uP));
    float visibility = max(max(edge, preview), smoothstep(start, start + .22, uP - band));
    if (visibility <= 0.) {
      gl_Position = vec4(2., 2., 2., 1.);
      gl_PointSize = 1.;
      return;
    }
    vec3 p = position;
    p += .006 * step(size, .05) * vec3(
      sin(uTime + seed * 40.),
      cos(uTime * .8 + seed * 70.),
      sin(uTime * .9 + seed * 90.)
    );

    if (free > .5 && free < 1.5) {            /* wander inside the pyramid */
      float t = uTime * (.14 + .18 * seed), o = seed * 400.;
      p += vec3(
        .32 * sin(t + o) + .12 * sin(t * 2.3 + o * 3.),
        .07 * sin(t * 1.4 + o * 2.),
        .32 * cos(t * .9 + o * 5.) + .12 * cos(t * 1.9 + o)
      );
      float w = 2.1 * (1. - lvl) * .95;
      p.xz = clamp(p.xz, -w, w);
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.);
    vec4 c = projectionMatrix * mv;
    vec2 k = vec2(uAspect, 1.);
    vec2 d = (c.xy / c.w - uMouse) * k;
    float r1 = fract(sin(dot(position, vec3(12.99, 78.23, 37.72))) * 43758.55);
    float r2 = fract(r1 * 91.7);
    float an = atan(d.y, d.x + .00001);

    /* uneven, shifting outline instead of a circle */
    float R = .3 * (1. + .07 * sin(an * 3. + uTime * .8) + .04 * sin(an * 5. - uTime)) * (.94 + .12 * r1);
    float f = smoothstep(R, 0., length(d));
    float tw = (r2 - .5) * .5;                /* each particle flies off at its own angle */
    vec2 dir = mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * normalize(d + .0001);
    mv.xy += dir * f * (.2 + .22 * r1);

    vec2 q = (c.xy / c.w - uTap) * k;
    float ring = exp(-pow((length(q) - uTapT * 1.6) * 8., 2.)) * max(0., 1. - uTapT);
    mv.xy += normalize(q + .0001) * ring * .7;

    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * mix(1. + .85 * preview, uEdgeScale, edge) * uScale * (1. + f + ring) / -mv.z;

    /* Royal blue layers with a red peak */
    vC = band < .5
      ? vec3(.043, .063, .149)
      : band < 1.5
      ? vec3(.09, .23, .67)
      : band < 2.5
      ? vec3(.12, .30, .82)
      : vec3(.255, .412, .882);
    if (band > 3.5) {
      vC = mix(vec3(.847, .290, .227), vec3(.98, .37, .2), smoothstep(.82, .98, lvl));
    }
    // Separate the two visible facets even when motion is reduced.
    vC *= mix(1., abs(position.x) > abs(position.z) ? .79 : 1.08, preview);
    vC *= .92 + .16 * fract(seed * 7.31);     /* slight variation inside a layer */
    vC = mix(vC, vec3(.965, .769, .271), max(f, ring)); /* hover and tap */
    vA = visibility * (.65 + .3 * seed);
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vC;
  varying float vA;

  void main() {
    float d = length(gl_PointCoord - .5);
    if (d > .5 || vA < .01) discard;
    gl_FragColor = vec4(vC, vA * smoothstep(.5, .43, d));
  }
`;

const STAGES = [
  ['Employability Reset', '50h', 'Foundation · aptitude & core code'],
  ['Technical Depth', '60h', 'Core · branch fundamentals'],
  ['Specialisation', '80h', 'Applied · cloud, DSA & builds'],
  ['Interview Mastery', '30h', 'Performance · mock tech + HR'],
  ['Offer Conversion', '20h', 'Outcome · capstone + drive'],
];

/**
 * 3D Three.js Particle Pyramid:
 * 5-layer royal blue and red particle pyramid with interior drifting particles,
 * animated stage callouts, pointer hover dispersion, tap ripple,
 * and drag-to-spin interaction.
 */
export function ParticlePyramid({ className = '' }) {
  const trackRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const labelsRef = useRef(null);
  const arrowsRef = useRef(null);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    const labelRail = labelsRef.current;
    const arrows = arrowsRef.current;
    if (!wrap || !track || !canvas || !labelRail || !arrows) return undefined;

    const sketches = track.querySelector('.hero-sketches');
    const calm = prefersReducedMotion();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    canvas.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    /* Pyramid size & 5-layer geometry */
    const BASE = 2.1;
    const H = 3.2;
    // Keep whole rows per tier, with a smaller vertex budget for phones.
    const compact = canvas.clientWidth < 320;
    const LAYERS = compact ? 110 : 135;
    const faceDensity = compact ? 62 : 72;
    const interiorCount = compact ? 13500 : 16500;
    const GAP = 0.14;
    const band = [];
    const free = [];
    let loose = 0;
    const bandOf = (h) => Math.min(4, Math.floor(h * 5 + 1e-6));
    const pos = [];
    const lvl = [];
    const size = [];
    const seed = [];

    function add(x, h, z, s) {
      const b = bandOf(h);
      free.push(loose);
      band.push(b);
      pos.push(x, h * H - H / 2 + (b - 2) * GAP, z);
      lvl.push(h);
      size.push(s);
      seed.push(Math.random());
    }

    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];

    /* Faces: lattice rows */
    for (let i = 0; i < LAYERS; i++) {
      const h = i / LAYERS;
      const w = BASE * (1 - h);
      const n = Math.max(1, Math.round(w * faceDensity));
      corners.forEach((a, k) => {
        const b = corners[(k + 1) % 4];
        for (let j = 0; j < n; j++) {
          const t = (j + (i % 2) * 0.5) / n;
          add(
            (a[0] + (b[0] - a[0]) * t) * w,
            h,
            (a[1] + (b[1] - a[1]) * t) * w,
            0.025
          );
        }
      });
    }

    /* Interior particles: drift freely */
    loose = 1;
    for (let i = 0; i < interiorCount; i++) {
      // Reserve a fifth of the fill for even coverage near the narrow apex.
      const h = i % 5 === 0 ? Math.random() : 1 - Math.cbrt(Math.random());
      const w = BASE * (1 - h) * 0.94;
      add(
        (Math.random() * 2 - 1) * w,
        h,
        (Math.random() * 2 - 1) * w,
        0.012 + Math.random() * 0.024
      );
    }
    loose = 0;

    /* Dense particle edges for each of the 5 layers */
    for (let b = 0; b < 5; b++) {
      const lo = b / 5;
      const hi = (b + 1) / 5;
      const dy = (b - 2) * GAP - H / 2;
      const corner = (k, h) => [
        corners[k][0] * BASE * (1 - h),
        h * H + dy,
        corners[k][1] * BASE * (1 - h),
      ];
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        [
          [corner(k, lo), corner(n, lo)],
          [corner(k, hi), corner(n, hi)],
          [corner(k, lo), corner(k, hi)],
        ].forEach(([p, q]) => {
          const steps = Math.ceil(
            Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.012
          );
          for (let j = 0; j < steps; j++) {
            const t = j / steps;
            const h = Math.min(
              hi - 0.001,
              lo + ((hi - lo) * (p[1] + (q[1] - p[1]) * t - dy - lo * H)) / ((hi - lo) * H)
            );
            const j3 = () => (Math.random() - 0.5) * 0.01;
            free.push(3); // Outline particle
            band.push(b);
            pos.push(
              p[0] + (q[0] - p[0]) * t + j3(),
              p[1] + (q[1] - p[1]) * t + j3(),
              p[2] + (q[2] - p[2]) * t + j3()
            );
            lvl.push(h);
            size.push(0.024);
            seed.push(0.9);
          }
        });
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('lvl', new THREE.Float32BufferAttribute(lvl, 1));
    geo.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
    geo.setAttribute('band', new THREE.Float32BufferAttribute(band, 1));
    geo.setAttribute('free', new THREE.Float32BufferAttribute(free, 1));
    geo.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));

    const U = {
      uP: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uTap: { value: new THREE.Vector2() },
      uTapT: { value: 9 },
      uAspect: { value: 1 },
      uScale: { value: 1 },
      uEdgeScale: { value: 1 },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: true,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });

    const pyramid = new THREE.Points(geo, mat);
    pyramid.frustumCulled = false;
    pyramid.rotation.y = 0.5;
    scene.add(pyramid);

    const phone = window.matchMedia('(max-width: 767px)');
    const resize = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      U.uAspect.value = w / h;
      U.uEdgeScale.value = phone.matches ? 1.55 : 1;
      const far = Math.max(phone.matches ? 9.85 : 9.4, (phone.matches ? 9.9 : 10.8) / camera.aspect);
      camera.position.set(0, far * 0.12, far);
      camera.lookAt(0, 0, 0);

      // Reframe inside the canvas so the label rail and its guide stay fixed.
      const framing = THREE.MathUtils.clamp(w / 440, 0.45, 1);
      camera.zoom = 1 + 0.14 * framing;
      camera.setViewOffset(w, h, phone.matches ? 0 : w * 0.06 * framing, phone.matches ? h * 0.045 : 0, w, h);
      U.uScale.value =
        (h * renderer.getPixelRatio() * camera.zoom) /
        (2 * Math.tan((camera.fov * Math.PI) / 360));
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);
    window.addEventListener('resize', resize);

    const labels = STAGES.map(([name, hours, text], i) => {
      const element = document.createElement('div');
      element.className = 'pyr-stage-lab';
      element.innerHTML = `<b><span>0${i + 1} ${name}</span><i>${hours}</i></b><small>${text}</small>`;
      labelRail.appendChild(element);
      const group = document.createElementNS(arrows.namespaceURI, 'g');
      const line = document.createElementNS(arrows.namespaceURI, 'path');
      const tip = document.createElementNS(arrows.namespaceURI, 'path');
      tip.setAttribute('d', 'M-7 -3.5 0 0 -7 3.5Z');
      tip.classList.add('pyr-stage-arrow-tip');
      group.append(line, tip);
      arrows.appendChild(group);
      return { element, group, line, tip, visibility: 0 };
    });

    const guide = document.createElementNS(arrows.namespaceURI, 'path');
    guide.classList.add('pyr-stage-guide');
    arrows.prepend(guide);
    const updateLabels = (dt) => {
      const activeStage = Math.ceil(U.uP.value) - 1;

      const labelX = labelRail.offsetLeft - 4;
      const guideX = labelX - Math.min(35, canvas.clientWidth * 0.12);
      const centerY = ({ element }) => element.offsetTop + element.offsetHeight / 2;
      const progressY = THREE.MathUtils.clamp(U.uP.value, 0, labels.length - 1);
      const current = Math.floor(progressY);
      const startY = centerY(labels[0]);
      const endY = THREE.MathUtils.lerp(centerY(labels[current]),
        centerY(labels[Math.min(current + 1, labels.length - 1)]), progressY - current);
      guide.setAttribute('d', `M${guideX} ${startY} V${endY}`);
      guide.style.opacity = String(Math.min(U.uP.value, 1) * 0.35);

      labels.forEach((label, index) => {
        const visible = THREE.MathUtils.smoothstep(U.uP.value - index, 0, 0.32);
        const progress = calm || Math.abs(visible - label.visibility) < 0.002
          ? visible
          : THREE.MathUtils.lerp(label.visibility, visible, 1 - Math.exp(-dt * 14));
        label.visibility = progress;
        if (!calm) label.element.style.transform = `translateY(${(1 - progress) * 12}px)`;
        const active = index === activeStage;
        label.element.classList.toggle('now', active);
        label.group.classList.toggle('now', active);
        label.element.style.opacity = String(progress);
        label.group.style.display = progress < 0.015 ? 'none' : '';
        if (progress < 0.015) return;

        const y = centerY(label);
        const tipX = THREE.MathUtils.lerp(guideX, labelX, Math.min(1, progress * 1.25));
        label.line.setAttribute('d', `M${guideX} ${y} H${tipX}`);
        label.tip.setAttribute('transform', `translate(${tipX} ${y})`);
        label.group.style.opacity = String(progress * (active ? 0.9 : 0.46));
      });
    };

    /* Mouse and touch interaction */
    const el = renderer.domElement;
    const aim = new THREE.Vector2(9, 9);
    let dragging = false;
    let lastX = 0;
    let downX = 0;
    let downY = 0;
    let spin = 0;

    const ndc = (e) => {
      const r = el.getBoundingClientRect();
      return [
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      ];
    };

    const onPointerDown = (e) => {
      dragging = true;
      lastX = downX = e.clientX;
      downY = e.clientY;
      el.style.cursor = 'grabbing';
      const [nx, ny] = ndc(e);
      aim.set(nx, ny);
      U.uMouse.value.copy(aim);
    };

    const onPointerMove = (e) => {
      const [nx, ny] = ndc(e);
      aim.set(nx, ny);
      if (dragging) {
        spin += (e.clientX - lastX) * 0.0025;
        lastX = e.clientX;
      }
    };

    const onPointerUp = (e) => {
      dragging = false;
      el.style.cursor = 'grab';
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        const [nx, ny] = ndc(e);
        U.uTap.value.set(nx, ny);
        U.uTapT.value = 0;
      }
      if (e.pointerType !== 'mouse') aim.set(9, 9);
    };

    const onPointerLeave = () => {
      dragging = false;
      el.style.cursor = 'grab';
      aim.set(9, 9);
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointerleave', onPointerLeave);
    el.addEventListener('pointercancel', onPointerLeave);

    let isVisible = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    let sketchOffset = 0;
    const loop = () => {
      rafId = 0;
      if (!isVisible || document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const stickyTop = parseFloat(getComputedStyle(wrap).top) || 0;
      const trackRect = track.getBoundingClientRect();
      const scrollRange = phone.matches
        ? Math.max(240, trackRect.top + window.scrollY - stickyTop)
        : Math.max(1, track.offsetHeight - wrap.offsetHeight);
      const advance = Math.max(0, window.scrollY);
      // Counter the page scroll only while the stationary sketches fade.
      const offset = Math.min(advance, window.innerHeight);
      if (sketchOffset !== offset) {
        sketches.style.transform = 'translateY(' + offset + 'px)';
        sketchOffset = offset;
      }
      track.classList.toggle('has-progress', advance > 2);
      const target = 5 * Math.min(1, advance / (scrollRange * 0.84));
      const delta = target - U.uP.value;
      U.uP.value = calm || Math.abs(delta) < 0.005
        ? target
        : U.uP.value + delta * (1 - Math.exp(-dt * 12));
      if (!calm) U.uTime.value += dt;
      if (!calm) pyramid.rotation.y += dt * 0.18;
      pyramid.rotation.y += spin;
      spin *= 0.9;
      U.uTapT.value += dt;
      U.uMouse.value.lerp(aim, aim.x > 5 ? 1 : 0.25);
      renderer.render(scene, camera);
      updateLabels(dt);
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        clock.getDelta();
        rafId = requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Paint before the intro hands off to the page, including on Skip.
    loop();

    return () => {
      stopLoop();
      io.disconnect();
      if (ro) ro.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('pointercancel', onPointerLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      labels.forEach(({ element, group }) => {
        element.remove();
        group.remove();
      });
      guide.remove();
      el.remove();
    };
  }, []);

  return (
    <div ref={trackRef} className="particle-pyramid-track">
      <HeroSketches />
      <div
        ref={wrapRef}
        className={`particle-pyramid-wrap ${className}`.trim()}
        aria-hidden="true"
      >
        <div ref={canvasRef} className="particle-pyramid-canvas" />
        <svg ref={arrowsRef} className="pyr-stage-arrows" aria-hidden="true" />
        <div ref={labelsRef} className="pyr-stage-rail" />
      </div>
    </div>
  );
}
