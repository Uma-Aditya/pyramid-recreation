import { useEffect, useRef, useState } from 'react';
import { STAGES } from '../data/stages';
import { HeroSketches } from './HeroSketches';

// Keep the five stages readable while WebGL loads or if motion is disabled.
export function TrainingPyramid() {
  const [Model, setModel] = useState(null);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let mounted = true;
    function update() {
      if (motion.matches || !window.WebGL2RenderingContext) return setModel(null);
      import('./ParticlePyramid').then(({ ParticlePyramid }) => {
        if (mounted && !motion.matches) setModel(() => ParticlePyramid);
      }).catch(() => { if (mounted) setModel(null); });
    }
    update();
    motion.addEventListener('change', update);
    return () => { mounted = false; motion.removeEventListener('change', update); };
  }, []);
  return Model ? <>
    <Model onUnavailable={setModel} />
    <ol className="sr-only" aria-label="Five stages of placement training">
      {STAGES.map(([name, hours, detail]) => <li key={name}>{name}, {hours}. {detail}</li>)}
    </ol>
  </> : <StageDiagram />;
}

function StageDiagram() {
  const diagram = useRef(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const node = diagram.current;
    const sketches = node.querySelector('.hero-sketches');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      const scroll = Math.max(0, window.scrollY);
      node.classList.toggle('has-progress', scroll > 2);
      sketches.style.transform = motion.matches ? '' : `translateY(${Math.min(scroll, innerHeight)}px)`;
      const distance = node.getBoundingClientRect().top + window.scrollY;
      const ratio = window.scrollY / Math.max(240, distance - 72);
      setStep(motion.matches ? STAGES.length : Math.min(5, Math.floor(ratio * 5 + .45)));
    }
    sync();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        sync();
        window.addEventListener('scroll', sync, { passive: true });
      } else window.removeEventListener('scroll', sync);
    });
    observer.observe(node);
    motion.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      window.removeEventListener('scroll', sync);
    };
  }, []);

  return <div className="stage-diagram" ref={diagram}>
    <HeroSketches />
    <svg className="stage-model" viewBox="0 0 340 272" aria-hidden="true">
      <defs>
        <pattern id="stage-grain" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".9" fill="white" />
          <circle cx="3" cy="3" r=".55" fill="white" />
        </pattern>
      </defs>
      {['#172e71','#254aae','#365ed1','#587fed','#d94232'].map((color, i) => {
        const w = (5 - i) * 30;
        const t = w - 30;
        const y = 234 - i * 46;
        const top = y - 39;
        const left = 'M' + (170-t) + ' ' + top + ' L' + (170-t*.16) + ' ' + (top+t*.19) +
          ' L' + (170-w*.16) + ' ' + (y+w*.19) + ' L' + (170-w) + ' ' + y + 'Z';
        const right = 'M' + (170-t*.16) + ' ' + (top+t*.19) + ' L' + (170+t) + ' ' + top +
          ' L' + (170+w) + ' ' + y + ' L' + (170-w*.16) + ' ' + (y+w*.19) + 'Z';
        return <g key={color} color={color} stroke="currentColor" strokeLinejoin="round" strokeWidth="1.35">
          <path d={left + right} fill="currentColor" fillOpacity=".09" />
          <g className="stage-fill" opacity={step > i ? 1 : .14}>
            <path d={left + right} fill="currentColor" />
            <path d={right} fill="#081333" opacity=".24" />
            <path d={left + right} fill="url(#stage-grain)" stroke="none" opacity=".63" />
          </g>
        </g>;
      })}
    </svg>
    <ol className="stage-list" aria-label="Five stages of placement training">
      {STAGES.map(([name, hours, detail], i) =>
        <li key={name} className={step === i + 1 ? 'current' : ''}>
          <span>0{i + 1}</span><div><strong>{name}</strong><small>{detail}</small></div><b>{hours}</b>
        </li>)}
    </ol>
  </div>;
}
