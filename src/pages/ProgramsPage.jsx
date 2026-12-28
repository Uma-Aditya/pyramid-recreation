import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { METHOD_PHASES, SYLLABUS_TRACKS } from '../data/pyramidData';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { prefersReducedMotion } from '../lib/motion';
import '../styles/programs.css';

const totalHours = METHOD_PHASES.reduce((sum, phase) => sum + phase.hours, 0);
const longestPhase = Math.max(...METHOD_PHASES.map(phase => phase.hours));

function Method() {
  const [selected, setSelected] = useState(0);
  const phase = METHOD_PHASES[selected];
  const start = METHOD_PHASES.slice(0, selected).reduce((sum, item) => sum + item.hours, 0);

  return (
    <section id="ruler" className="program-method pyr-dark" aria-labelledby="method-title">
      <div className="pyr-shell program-split">
        <div>
          <h2 id="method-title">The {totalHours}&#8209;hour method</h2>
          <div className="phase-note" aria-live="polite">
            <div key={phase.stage} className="program-reveal">
              <strong>Hours {start + 1}–{start + phase.hours}</strong>
              <p>{phase.outcome}</p>
            </div>
          </div>
        </div>
        <div className="phase-list" role="group" aria-label="Training stages">
          {METHOD_PHASES.map((item, index) => (
            <button key={item.stage} type="button" aria-pressed={selected === index}
              onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index); }}
              onClick={() => setSelected(index)}>
              <span>{item.stage}</span>
              <strong>{item.name}</strong>
              <span className="phase-bar" aria-hidden="true">
                <span style={{ width: (100 * item.hours / longestPhase) + '%' }} />
              </span>
              <span>{item.hours}h</span>
            </button>
          ))}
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
