import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { METHOD_PHASES, SYLLABUS_TRACKS } from '../data/pyramidData';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { prefersReducedMotion } from '../lib/motion';
import '../styles/programs.css';

const totalHours = METHOD_PHASES.reduce((sum, phase) => sum + phase.hours, 0);
const stages = METHOD_PHASES.map((phase, index) => ({
  ...phase,
  start: METHOD_PHASES.slice(0, index).reduce((sum, item) => sum + item.hours, 0),
}));

function HourDial({ selected }) {
  const degrees = 360 / totalHours;
  return (
    <svg className="hour-dial" viewBox="-164 -164 328 328" aria-hidden="true">
      <circle r="124" fill="none" stroke="currentColor" strokeOpacity=".3" />
      {stages.map(({ stage, start, hours }, i) => {
        const angle = (start + hours / 2) * degrees * Math.PI / 180;
        return (
          <g key={stage} className={selected === i ? 'lit' : ''}>
            {Array.from({ length: hours }, (_, h) => (
              <path key={h} transform={`rotate(${(start + h) * degrees})`}
                d={h === 0 ? 'M0 -125V-162' : h % 10 === 0 ? 'M0 -131V-157' : 'M0 -131V-149'}
                stroke="currentColor" strokeWidth={h === 0 ? 2 : 1.5} />
            ))}
            <text x={102 * Math.sin(angle)} y={-102 * Math.cos(angle)} dy=".35em">{stage}</text>
          </g>
        );
      })}
      <text className="dial-total" y="10">{totalHours}</text>
      <text className="dial-unit" y="36">hours</text>
    </svg>
  );
}

function Method() {
  const [selected, setSelected] = useState(0);
  const phase = stages[selected];
  return (
    <section id="ruler" className="program-method pyr-dark" aria-labelledby="method-title">
      <div className="pyr-shell program-split">
        <figure>
          <HourDial selected={selected} />
          <figcaption aria-live="polite">Hours {phase.start + 1}–{phase.start + phase.hours} · {phase.name}</figcaption>
        </figure>
        <div>
          <h2 id="method-title">The {totalHours}&#8209;hour method</h2>
          <div className="phase-list" role="group" aria-label="Training stages">
            {stages.map((item, index) => (
              <button key={item.stage} type="button" aria-pressed={selected === index}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index); }}
                onClick={() => setSelected(index)}>
                <span>{item.stage}</span>
                <strong>{item.name}</strong>
                <span>{item.hours} hrs</span>
                <small>{item.outcome}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const trackOverview = {
  product: {
    photo: 'edtech-platform',
    description: 'Students practise timed coding problems, design services and build a web application they can defend in a product engineering interview.',
  },
  service: {
    photo: 'campus-collab',
    description: 'Students prepare for IT services recruitment through aptitude tests, programming exercises, group discussions and mock interviews.',
  },
  elite: {
    photo: 'placement-mentorship',
    description: 'Selected students build and deploy AI applications, then present a working product for engineering review.',
  },
};

function Modules({ track, initialModule }) {
  const [expanded, setExpanded] = useState(initialModule);
  const overview = trackOverview[track.id];
  const hours = track.modules.reduce((sum, mod) => sum + mod.hours, 0);
  return (
    <>
      <div className="course-overview program-reveal">
        <img src={'/images/' + overview.photo + '.jpg'} alt="" width="1344" height="820" loading="lazy" />
        <p>{overview.description}</p>
        <div>{track.modules.length} modules <span aria-hidden="true">/</span> {hours} hours</div>
      </div>
      <ol className="course-list program-reveal" aria-label={track.label}>
        {track.modules.map((mod, i) => {
          const open = expanded === i;
          const id = track.id + '-module-' + i;
          return (
            <li key={mod.name} className="course-module" id={id + "-row"}>
              <button type="button" aria-expanded={open} aria-controls={id}
                onClick={() => setExpanded(open ? null : i)}>
                <span aria-hidden="true">0{i + 1}</span>
                <strong>{mod.name}</strong>
                <span>{mod.hours} hrs</span>
                <span className="course-toggle" aria-hidden="true" />
              </button>
              <p>{mod.after}</p>
              <div className="course-fold" id={id} aria-hidden={!open}>
                <div><p><strong>Topics covered</strong> {mod.topics}</p></div>
              </div>
            </li>
          );
        })}
      </ol>
      <dl className="course-meta">
        <div><dt>Technology stack</dt><dd>{track.stack}</dd></div>
        <div><dt>Target recruiters</dt><dd>{track.recruiters}</dd></div>
      </dl>
    </>
  );
}

export function ProgramsPage() {
  useDocumentMeta(
    'Programs & 240-Hour Method | Pyramid Innovations',
    'Five stages of campus placement training, with product-based, service-based and advanced AI syllabuses.'
  );
  const location = useLocation();
  const curriculum = useRef(null);
  const initialLocation = useRef(location);
  const linkedTrack = SYLLABUS_TRACKS.find(t => t.id === location.hash.slice(1));
  const moduleName = new URLSearchParams(location.search).get('module');
  const initialModule = linkedTrack?.modules.findIndex(mod => mod.name === moduleName) ?? -1;
  const [track, setTrack] = useState(linkedTrack || SYLLABUS_TRACKS[0]);

  useEffect(() => {
    if (!location.hash) return;
    if (linkedTrack) setTrack(linkedTrack);
    const section = linkedTrack ? curriculum.current : document.getElementById(location.hash.slice(1));
    const instant = location === initialLocation.current || prefersReducedMotion();
    const frame = requestAnimationFrame(() => {
      const row = initialModule >= 0 && document.getElementById(linkedTrack.id + '-module-' + initialModule + '-row');
      (row || section)?.scrollIntoView({ block: row ? 'center' : 'start', behavior: instant ? 'instant' : 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location, linkedTrack, initialModule]);

  return (
    <div className="program-page pyr-light">
      <section className="pyr-shell program-intro">
        <div className="program-reveal">
          <h1>Campus placement <em>training.</em></h1>
          <p>Students across nine engineering branches spend 240 hours practising coding, building projects and preparing for interviews.</p>
          <div className="program-actions">
            <Link className="pyr-btn pyr-btn-primary audit-link" to="#curriculum">Explore tracks ↓</Link>
            <Link className="pyr-text-action" to="/contact">Request an audit</Link>
          </div>
        </div>
        <figure>
          <img src="/images/placement-mentorship.jpg" alt="Students discussing their work with a mentor" fetchPriority="high" />
          <figcaption>60% of training time is hands-on</figcaption>
        </figure>
      </section>

      <Method />

      <section ref={curriculum} id="curriculum" className="program-curriculum" aria-labelledby="curriculum-title">
        <div className="pyr-shell course-picker">
          <h2 id="curriculum-title">Curriculum <em>by track</em></h2>
          <div role="group" aria-label="Choose a training track">
            {SYLLABUS_TRACKS.map(item => (
              <button type="button" key={item.id} id={'track-' + item.id}
                aria-pressed={item.id === track.id}
                onClick={() => setTrack(item)}>
                {item.label.replace(' Track', '')}
              </button>
            ))}
          </div>
          <Modules key={track.id + initialModule} track={track} initialModule={track === linkedTrack ? initialModule : null} />
        </div>
      </section>
    </div>
  );
}
