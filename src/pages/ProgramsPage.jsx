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

function Modules({ track }) {
  const [pinned, setPinned] = useState(0);
  const [preview, setPreview] = useState(null);
  return (
    <div className="course-content program-reveal">
      <p>{track.purpose}</p>
      <div className="course-list" onPointerLeave={() => setPreview(null)}>
        {track.modules.map((mod, i) => {
          const open = i === pinned || i === preview;
          const id = track.id + '-module-' + i;
          return (
            <div key={mod.name} className="course-module">
              <button type="button" aria-expanded={open} aria-controls={id}
                onPointerEnter={e => {
                  if (e.pointerType === 'mouse' && window.matchMedia('(min-width:768px)').matches) setPreview(i);
                }}
                onClick={() => {
                  setPreview(null);
                  setPinned(i === pinned ? null : i);
                }}>
                <span>0{i + 1}</span>
                <strong>{mod.name}</strong>
                <span>{mod.hours} hrs</span>
                <span className="course-toggle" aria-hidden="true" />
              </button>
              <div className="course-fold" id={id} aria-hidden={!open}>
                <div>
                  <p>{mod.after}</p>
                  <p><strong>Topics</strong> {mod.topics}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <dl className="course-meta">
        <div><dt>Technology stack</dt><dd>{track.stack}</dd></div>
        <div><dt>Target recruiters</dt><dd>{track.recruiters}</dd></div>
      </dl>
    </div>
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
  const [track, setTrack] = useState(linkedTrack || SYLLABUS_TRACKS[0]);

  useEffect(() => {
    if (!location.hash) return;
    if (linkedTrack) setTrack(linkedTrack);
    const section = linkedTrack ? curriculum.current : document.getElementById(location.hash.slice(1));
    const instant = location === initialLocation.current || prefersReducedMotion();
    const frame = requestAnimationFrame(() => {
      section?.scrollIntoView({ behavior: instant ? 'instant' : 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location, linkedTrack]);

  return (
    <div className="program-page pyr-light">
      <section className="pyr-shell program-intro">
        <div className="program-reveal">
          <h1>Campus placement <em>training.</em></h1>
          <p>Students build projects, practise coding and rehearse interviews in a 240-hour program tailored to nine engineering branches.</p>
          <div className="program-actions">
            <Link className="pyr-btn pyr-btn-primary audit-link" to="#curriculum">Explore tracks ↓</Link>
            <Link className="pyr-text-action" to="/contact">Book an institutional audit</Link>
          </div>
        </div>
        <figure>
          <img src="/images/placement-mentorship.jpg" alt="Students discussing their work with a mentor" fetchPriority="high" />
          <figcaption>60% hands-on practice</figcaption>
        </figure>
      </section>

      <Method />

      <section ref={curriculum} id="curriculum" className="pyr-shell program-split program-curriculum" aria-labelledby="curriculum-title">
        <div className="course-picker">
          <h2 id="curriculum-title">Curriculum by track</h2>
          <div role="group" aria-label="Choose a training track">
            {SYLLABUS_TRACKS.map(item => (
              <button type="button" key={item.id} id={'track-' + item.id}
                aria-pressed={item.id === track.id}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setTrack(item); }}
                onClick={() => setTrack(item)}>
                {item.label.replace(' Track', '')}<span aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        </div>
        <Modules key={track.id} track={track} />
      </section>
    </div>
  );
}
