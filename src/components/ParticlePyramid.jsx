import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../lib/motion';

const VERTEX_SHADER = `
  attribute float lvl, size, seed, band, free;
  uniform float uAct;
  uniform vec3 cAct;
  uniform float uP, uTime, uTapT, uAspect, uScale;
  uniform vec2 uMouse, uTap;
  uniform vec3 cLow, cMid, cTop;
  varying vec3 vC;
  varying float vA;

  void main() {
    float a = smoothstep(0., 1., clamp((uP * 1.18 - lvl - seed * .06) / .12, 0., 1.));
    vec3 p = position;
    p.xz *= 1. + (1. - a) * (.5 + seed);      /* gathers inward */
    p.y -= (1. - a) * (.5 + seed * .6);       /* rises from below */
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
    gl_PointSize = size * uScale * (1. + f + ring) / -mv.z;

    /* sandstone: warm tan base, lighter going up, gold peak */
    vC = band < .5
      ? vec3(.663, .447, .204)
      : band < 1.5
      ? vec3(.737, .529, .251)
      : band < 2.5
      ? vec3(.804, .612, .310)
      : vec3(.855, .690, .400);
    if (band > 3.5) {
      vC = mix(vec3(.925, .690, .110), vec3(.975, .750, .090), smoothstep(.82, .98, lvl));
    }
    vC *= .88 + .24 * fract(seed * 7.31);     /* slight variation inside a layer */
    vC = mix(vC, vec3(.95, .66, .14), max(f, ring)); /* hover and tap */
    vA = a * (.65 + .3 * seed);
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
 * 5-layer sandstone & gold particle pyramid with interior drifting particles,
 * animated SVG stage arrows & callouts, pointer hover dispersion, tap ripple,
 * and drag-to-spin interaction.
 */
export function ParticlePyramid({ className = '' }) {
  const trackRef = useRef(null);
  const wrapRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    const svg = svgRef.current;
    if (!wrap || !track || !svg) return undefined;

    const calm = prefersReducedMotion();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    wrap.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    /* Pyramid size & 5-layer geometry */
    const BASE = 2.1;
    const H = 3.2;
    const LAYERS = 40;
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
      const n = Math.max(1, Math.round(w * 24));
      corners.forEach((a, k) => {
        const b = corners[(k + 1) % 4];
        for (let j = 0; j < n; j++) {
          const t = j / n;
          add(
            (a[0] + (b[0] - a[0]) * t) * w,
            h,
            (a[1] + (b[1] - a[1]) * t) * w,
            0.028
          );
        }
      });
    }

    /* Interior particles: drift freely */
    loose = 1;
    for (let i = 0; i < 4000; i++) {
      const h = 1 - Math.cbrt(Math.random());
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
            Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.03
          );
          for (let j = 0; j < steps; j++) {
            const t = j / steps;
            const h = Math.min(
              hi - 0.001,
              lo + ((hi - lo) * (p[1] + (q[1] - p[1]) * t - dy - lo * H)) / ((hi - lo) * H)
            );
            const j3 = () => (Math.random() - 0.5) * 0.01;
            free.push(0);
            band.push(b);
            pos.push(
              p[0] + (q[0] - p[0]) * t + j3(),
              p[1] + (q[1] - p[1]) * t + j3(),
              p[2] + (q[2] - p[2]) * t + j3()
            );
            lvl.push(h);
            size.push(0.022);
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
      uP: { value: calm ? 1 : 0.34 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uTap: { value: new THREE.Vector2() },
      uTapT: { value: 9 },
      uAspect: { value: 1 },
      uScale: { value: 1 },
      uAct: { value: 0 },
      cAct: { value: new THREE.Color('#c58a14') },
      cLow: { value: new THREE.Color('#254333') },
      cMid: { value: new THREE.Color('#5d8a6e') },
      cTop: { value: new THREE.Color('#d9a32b') },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });

    const pyramid = new THREE.Points(geo, mat);
    pyramid.frustumCulled = false;
    pyramid.rotation.y = 0.5;
    scene.add(pyramid);

    const resize = () => {
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      U.uAspect.value = w / h;
      const wide = w >= 480;
      const far = Math.max(wide ? 9.4 : 10.0, (wide ? 10.2 : 11.0) / Math.max(0.8, camera.aspect));
      camera.position.set(0, far * 0.12, far);
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(w, h, w * 0.15, 0, w, h);
      camera.updateProjectionMatrix();
      U.uScale.value =
        (h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(wrap);
    window.addEventListener('resize', resize);

    /* Stage labels & SVG arrow callouts, base (01) to peak (05) */
    const labels = STAGES.map(([name, hours, text], i) => {
      const d = document.createElement('div');
      d.className = 'pyr-stage-lab';
      d.innerHTML = `<b><span>0${i + 1} ${name}</span><i>${hours}</i></b><small>${text}</small>`;
      wrap.appendChild(d);

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const head = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      head.setAttribute('d', 'M-7 -4L1 0L-7 4z');
      head.setAttribute('fill', '#7a5a2e');
      svg.appendChild(line);
      svg.appendChild(head);
      return { d, line, head, g: calm ? 1 : 0 };
    });

    const point = new THREE.Vector3();
    const restMatrix = new THREE.Matrix4().makeRotationY(0.5);
    const placeLabels = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;

      const built = U.uP.value * 1.18;
      const wide = w >= 480;
      camera.updateMatrixWorld();

      labels.forEach((item, b) => {
        const { d, line, head } = item;
        const lv = b / 5 + 0.09;
        let x = -1e9;
        let y = 0;

        corners.forEach((c) => {
          point
            .set(c[0] * BASE * (1 - lv), lv * H - H / 2 + (b - 2) * GAP, c[1] * BASE * (1 - lv))
            .applyMatrix4(restMatrix)
            .project(camera);
          const px = ((point.x + 1) / 2) * w;
          if (px > x) {
            x = px;
            y = ((1 - point.y) / 2) * h;
          }
        });

        item.g += ((built >= b / 5 + 0.25 ? 1 : 0) - item.g) * 0.08;
        const g = item.g;
        const tx = w * (wide ? 0.72 : 0.61) - 6;
        const ty = h / 2 + (2 - b) * Math.min(h * 0.165, wide ? 68 : 50);

        d.style.top = `${ty}px`;
        d.classList.toggle('now', b === Math.min(4, Math.max(0, Math.floor((built - 0.25) * 5))));
        d.style.opacity = String(Math.max(0, (g - 0.55) / 0.45));
        d.style.marginLeft = `${(1 - g) * 18}px`;

        line.style.display = 'none';
        const showHead = g > 0.05;
        head.style.display = showHead ? '' : 'none';

        if (showHead) {
          const headX = tx - 4 + (1 - g) * 18;
          head.setAttribute('transform', `translate(${headX} ${ty})`);
          head.style.opacity = String(Math.max(0, (g - 0.4) / 0.6));
        }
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

    const loop = () => {
      rafId = 0;
      if (!isVisible || document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      // Reveal the five layers as the pinned stage moves through its scroll track.
      // Starts visibly formed at base (0.34) on initial load, then builds to apex (1.0).
      const navH =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
        ) || 104;
      const trackRect = track.getBoundingClientRect();
      const scrollRange = Math.max(1, track.offsetHeight - (window.innerHeight - navH));
      const scrollProgress = Math.max(0, Math.min(1, (navH - trackRect.top) / scrollRange));
      const targetProgress = 0.34 + 0.66 * Math.min(1, scrollProgress / 0.82);
      U.uP.value += (targetProgress - U.uP.value) * Math.min(1, dt * 4.5);
      if (!calm) U.uTime.value += dt;
      if (!calm) pyramid.rotation.y += dt * 0.18;
      pyramid.rotation.y += spin;
      spin *= 0.9;
      U.uTapT.value += dt;
      U.uMouse.value.lerp(aim, aim.x > 5 ? 1 : 0.25);
      U.uAct.value = Math.min(4, Math.max(0, Math.ceil((U.uP.value * 1.18 - 0.18) * 5) - 1));

      renderer.render(scene, camera);
      placeLabels();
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

    startLoop();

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
      labels.forEach(({ d, line, head }) => {
        if (d.parentNode === wrap) wrap.removeChild(d);
        if (line.parentNode === svg) svg.removeChild(line);
        if (head.parentNode === svg) svg.removeChild(head);
      });
      if (el.parentNode === wrap) wrap.removeChild(el);
    };
  }, []);

  return (
    <div ref={trackRef} className="particle-pyramid-track">
      <div
        ref={wrapRef}
        className={`particle-pyramid-wrap ${className}`.trim()}
        aria-hidden="true"
      >
        <svg ref={svgRef} className="pyr-stage-svg" aria-hidden="true" />
      </div>
    </div>
  );
}
