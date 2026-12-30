import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PARTNER_INSTITUTIONS, RECRUITER_PARTNERS } from '../data/pyramidData';
import { PhotoStack } from '../components/reactbits/PhotoStack';
import { CollegePhotoStack } from '../components/reactbits/CollegePhotoStack';

const STACK_PICTURES = [
  {
    src: '/images/placement-mentorship.webp',
    alt: 'Placement mentorship session with engineering students',
    tag: 'Campus Mentorship',
    title: 'Mock interviews with mentors',
    caption: 'Students practise technical and HR interviews.',
  },
  {
    src: '/images/campus-collab.webp',
    alt: 'Students collaborating during a 240-hour hands-on lab',
    tag: '240h Method',
    title: '60% Hands-On Technical Labs',
    caption: 'Branch-aligned full-stack, DSA, and AI engineering workshops.',
  },
  {
    src: '/images/architecture-campus.webp',
    alt: 'Partner university campus architecture in daylight',
    tag: 'Colleges featured',
    title: '19+ Core Academic Partnerships',
    caption: 'Training across several semesters in Hyderabad, Bengaluru and other cities.',
  },
  {
    src: '/images/edtech-platform.webp',
    alt: 'GrayMatter Technologies connected EdTech platform workspace',
    tag: 'Campus platforms',
    title: 'Skills assessment',
    caption: 'Placement teams track student progress from first year to hiring season.',
  },
  {
    src: '/images/previews/placeeazee.webp',
    alt: 'PlaceeaZee AI interview simulation platform preview',
    tag: 'PlaceeaZee',
    title: 'Mock interviews by company',
    caption: 'Structured interview drills calibrated to product and service hiring rounds.',
  },
  {
    src: '/images/previews/competenzee.webp',
    alt: 'CompetenZee skill diagnostics platform preview',
    tag: 'CompetenZee',
    title: 'Skills by class',
    caption: 'Placement teams can see where students need more coding or aptitude practice.',
  },
];

const FEATURED_STORIES = [
  {
    short: 'CVR',
    metric: 'Coding-Round Conversion',
    quote:
      'Weekly cohort readiness tracking and company-pattern mock rounds noticeably lifted our coding-round conversion across product and IT drives.',
    role: 'Training & Placement Cell · Hyderabad',
    photos: [
      {
        src: '/images/placement-mentorship.webp',
        alt: 'CVR College of Engineering placement mentorship cohort',
        label: 'Live Mock Panels',
      },
      {
        src: '/images/previews/competenzee.webp',
        alt: 'CVR College CompetenZee skill diagnostic heatmaps',
        label: 'CompetenZee Diagnostics',
      },
      {
        src: '/images/campus-collab.webp',
        alt: 'CVR College hands-on coding lab collaboration',
        label: '240h Coding Labs',
      },
    ],
  },
  {
    short: 'KLU',
    metric: '240h Structured Tracks',
    quote:
      'Structured 240-hour tracks paired with CompetenZee diagnostics gave faculty and students clear benchmarks before every hiring season.',
    role: 'Academic & Employability Leadership · Guntur',
    photos: [
      {
        src: '/images/campus-collab.webp',
        alt: 'KL University hands-on 240h engineering workshop',
        label: '240h Engineering Labs',
      },
      {
        src: '/images/previews/campusezee.webp',
        alt: 'KL University CampusEZee workflow integration',
        label: 'CampusEZee Tracking',
      },
      {
        src: '/images/architecture-campus.webp',
        alt: 'KL University campus grounds',
        label: 'Campus Delivery',
      },
    ],
  },
  {
    short: 'NIET',
    metric: 'Applied AI & Mock Panels',
    quote:
      'Applied AI builds and PlaceeaZee simulations bridged the gap between classroom theory and live product-engineering interviews.',
    role: 'Engineering Career Readiness · Greater Noida',
    photos: [
      {
        src: '/images/edtech-platform.webp',
        alt: 'NIET Elite AI Batch and platform workspace',
        label: 'Elite AI Batch',
      },
      {
        src: '/images/previews/placeeazee.webp',
        alt: 'NIET PlaceeaZee AI interview simulation',
        label: 'PlaceeaZee AI Rounds',
      },
      {
        src: '/images/placement-mentorship.webp',
        alt: 'NIET product-engineering mentorship review',
        label: 'Product Mentorship',
      },
    ],
  },
  {
    short: 'GNU',
    metric: 'End-to-End Visibility',
    quote:
      'Connecting CampusEZee workflows with FluenZee communication labs gave us end-to-end visibility from enrolment through final placement.',
    role: 'Institutional Operations · Hyderabad',
    photos: [
      {
        src: '/images/architecture-campus.webp',
        alt: 'Guru Nanak University campus partnership',
        label: 'Partner Campus',
      },
      {
        src: '/images/previews/campusezee.webp',
        alt: 'Guru Nanak University CampusEZee operations',
        label: 'CampusEZee ERP',
      },
      {
        src: '/images/edtech-platform.webp',
        alt: 'Guru Nanak University FluenZee communication labs',
        label: 'FluenZee Labs',
      },
    ],
  },
  {
    short: 'SJ',
    metric: '5-Stage Progression',
    quote:
      'The five-stage progression from aptitude reset to mock panels helped students enter live campus drives with measurable confidence.',
    role: 'Placement & Career Guidance · Mangaluru',
    photos: [
      {
        src: '/images/previews/placeeazee.webp',
        alt: 'St. Joseph Engineering College interview mastery workflow',
        label: 'Interview Mastery',
      },
      {
        src: '/images/placement-mentorship.webp',
        alt: 'St. Joseph Engineering College placement panel',
        label: '5-Stage Mentorship',
      },
      {
        src: '/images/previews/competenzee.webp',
        alt: 'St. Joseph Engineering College CompetenZee analytics',
        label: 'Readiness Benchmarks',
      },
    ],
  },
];

const FILTER_OPTIONS = [
  { id: 'all', label: 'All colleges' },
  { id: 'training', label: 'Training' },
  { id: 'edtech', label: 'Campus platforms' },
  { id: 'placements', label: 'Placements' },
];

const ROTATING_OUTCOMES = [
  'placement readiness.',
  'product engineering.',
  'mock interviews.',
  'coding practice.',
];

function classifyPartner(inst) {
  const joined = `${inst.courses.join(' ')} ${inst.improvement}`.toLowerCase();
  const tags = ['all'];
  if (joined.includes('240h') || joined.includes('track') || joined.includes('training')) {
    tags.push('training');
  }
  if (
    joined.includes('campusezee') ||
    joined.includes('edvanta') ||
    joined.includes('competenzee') ||
    joined.includes('fluenzee') ||
    joined.includes('placeeazee')
  ) {
    tags.push('edtech');
  }
  if (
    joined.includes('placement') ||
    joined.includes('interview') ||
    joined.includes('hiring') ||
    joined.includes('offer')
  ) {
    tags.push('placements');
  }
  return tags;
}

function PartnerOutcome({ institution }) {
  const { name, logo, short, city, improvement, courses } = institution;

  return (
    <>
      <div className="testimonials-voice-head">
        <span className={`home-partner-logo ${logo ? 'has-image' : ''}`} aria-hidden="true">
          {logo ? (
            <img src={logo} alt="" className="home-partner-logo-img" loading="lazy" decoding="async" />
          ) : short}
        </span>
        <div className="testimonials-voice-title-wrap">
          <h3>{name}</h3>
          <span>{city}</span>
        </div>
      </div>
      <p className="testimonials-voice-desc">{improvement}</p>
      <div className="testimonials-voice-tags">
        {courses.map((course) => (
          <span key={course} className="testimonials-voice-tag">{course}</span>
        ))}
      </div>
    </>
  );
}

export function TestimonialsPage() {
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [activeFilter, setActiveFilter] = useState('all');
  const { hash } = useLocation();
  const [viewMode, setViewMode] = useState('grid');

  // The route can finish loading after the app's initial anchor lookup.
  useEffect(() => {
    if (hash !== '#institutions') return;
    setViewMode('grid');
    const frame = requestAnimationFrame(() => document.getElementById('institutions')?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [deckDirection, setDeckDirection] = useState(1);


  const instByShort = useMemo(() => {
    const map = new Map();
    PARTNER_INSTITUTIONS.forEach((inst) => map.set(inst.short, inst));
    return map;
  }, []);

  const collegeOptions = useMemo(
    () =>
      FEATURED_STORIES.map((story) => {
        const inst = instByShort.get(story.short);
        return {
          label: inst?.name || story.short,
          value: story.short,
        };
      }),
    [instByShort]
  );

  const filteredInstitutions = useMemo(() => {
    if (activeFilter === 'all') return PARTNER_INSTITUTIONS;
    return PARTNER_INSTITUTIONS.filter((inst) =>
      classifyPartner(inst).includes(activeFilter)
    );
  }, [activeFilter]);

  const deckSize = filteredInstitutions.length;
  const deckInstitution = filteredInstitutions[deckIndex];

  const stepDeck = (direction) => {
    setDeckDirection(direction);
    setDeckIndex((index) => (index + direction + deckSize) % deckSize);
  };

  const activeStory = FEATURED_STORIES[activeStoryIdx] || FEATURED_STORIES[0];
  const activeInst = instByShort.get(activeStory.short);

  return (
    <div className="testimonials-page">
      <section className="pyr-section pyr-dark testimonials-hero">
        <div className="pyr-shell pyr-grid testimonials-hero-grid">
          <div className="testimonials-hero-copy">
            <h1 className="testimonials-hero-title">
              <span>Campus voices on </span>
              <span className="testimonials-hero-rotating">{ROTATING_OUTCOMES[0]}</span>
            </h1>
            <p className="testimonials-hero-lead" data-anim="lead">
              Hear from placement teams about the coding rounds, projects and interviews their students prepared for.
            </p>

            <div className="testimonials-hero-metrics" data-anim="lead">
              <div className="testimonials-metric">
                <strong>
                  {PARTNER_INSTITUTIONS.length}+
                </strong>
                <span>Colleges featured</span>
              </div>
              <div className="testimonials-metric">
                <strong>
                  240h
                </strong>
                <span>Training per track</span>
              </div>
              <div className="testimonials-metric">
                <strong>
                  {RECRUITER_PARTNERS.length}+
                </strong>
                <span>Recruiters featured</span>
              </div>
            </div>

            <div className="pyr-btn-group testimonials-hero-actions" data-anim="lead">
              <a href="#campus-stories" className="pyr-btn pyr-btn-apex">
                Explore campus stories
              </a>
              <Link to="/contact" className="pyr-text-action">
                Request an audit
              </Link>
            </div>
          </div>

          <div className="testimonials-hero-stack-col">
            <PhotoStack cards={STACK_PICTURES} />
          </div>
        </div>
      </section>

      <section
        id="campus-stories"
        className="pyr-light testimonials-index-section"
      >
        <div className="testimonials-index-sticky">
          <div className="pyr-shell pyr-grid">
            <div className="testimonials-wheel-layout">
              <div className="testimonials-wheel-col">
                <div className="testimonials-index-head" data-anim="lead">
                  <h2>Stories from placement teams</h2>
                  <p className="testimonials-section-sub">
                    Choose a college and tap a photo to see the next one.
                  </p>
                </div>

                <select className="campus-picker" aria-label="Partner college" value={activeStoryIdx}
                  onChange={event => setActiveStoryIdx(Number(event.target.value))}>
                  {collegeOptions.map(({ label, value }, idx) => (
                    <option key={value} value={idx}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="testimonials-stack-stage-col">
                <CollegePhotoStack college={activeStory} institution={activeInst} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. FILTERABLE PARTNER OUTCOMES — Grid & Stream Views */}
      <section className="pyr-section pyr-sand testimonials-voices-section" aria-labelledby="partner-outcomes-title">
        <div className="pyr-shell">
          <div id="institutions" className="partner-deck-heading">
            <h2 id="partner-outcomes-title">Results by college</h2>
          </div>
          <div className="partner-deck-toolbar">
            <div className="testimonials-filter-row" role="group" aria-label="Filter partner outcomes">
              {FILTER_OPTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activeFilter === id}
                  className={`testimonials-filter-btn ${activeFilter === id ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveFilter(id);
                    setDeckIndex(0);
                    setDeckDirection(1);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="testimonials-view-controls" role="group" aria-label="Partner outcome view">
              {['stack', 'grid'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={viewMode === mode}
                  className={`testimonials-filter-btn ${viewMode === mode ? 'is-active' : ''}`}
                  onClick={() => setViewMode(mode)}
                >
                  {mode === 'stack' ? 'Stack' : 'Directory'}
                </button>
              ))}
            </div>
          </div>

          {deckSize === 0 ? (
            <p role="status">No partner outcomes match this filter.</p>
          ) : viewMode === 'grid' ? (
            <div className="testimonials-bento-grid partner-directory">
              {filteredInstitutions.map((inst) => (
                <article key={inst.short} className="testimonials-voice-card">
                  <PartnerOutcome institution={inst} />
                </article>
              ))}
            </div>
          ) : (
            <div className="partner-deck">
              <div className="partner-deck-nav">
                <label htmlFor="partner-deck-select">Partner institution</label>
                <select
                  id="partner-deck-select"
                  value={deckIndex}
                  onChange={(event) => {
                    const index = Number(event.target.value);
                    setDeckDirection(index < deckIndex ? -1 : 1);
                    setDeckIndex(index);
                  }}
                >
                  {filteredInstitutions.map(({ short, name }, index) => (
                    <option key={short} value={index}>{name}</option>
                  ))}
                </select>
                <div className="partner-deck-pagination">
                  <span aria-live="polite">{deckIndex + 1} / {deckSize}</span>
                  <button type="button" onClick={() => stepDeck(-1)} disabled={deckSize < 2} aria-label="Previous institution">
                    <span aria-hidden="true">&larr;</span>
                  </button>
                  <button type="button" onClick={() => stepDeck(1)} disabled={deckSize < 2} aria-label="Next institution">
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
              <div className="partner-deck-stack" data-layered={deckSize > 1} aria-live="polite" aria-atomic="true">
                <article
                  key={deckInstitution.short}
                  className="testimonials-voice-card partner-deck-card"
                  style={{ '--deck-enter-x': `${deckDirection * 22}px`, '--deck-enter-tilt': `${deckDirection * 3}deg` }}
                >
                  <PartnerOutcome institution={deckInstitution} />
                </article>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* D. HIRING ENTERPRISES NETWORK */}
      <section className="pyr-section pyr-light testimonials-recruiters-section">
        <div className="pyr-shell">
          <div className="testimonials-recruiters-head" data-anim="lead">
            <h2>Companies covered in training</h2>
          </div>
          <ul className="testimonials-recruiters-grid" role="list">
            {RECRUITER_PARTNERS.map((recruiter) => (
              <li key={recruiter.name} className="home-recruiter-tile">
                <span className="home-recruiter-logo">
                  <img
                    src={recruiter.logo}
                    alt={`${recruiter.name} logo`}
                    className="home-recruiter-logo-img"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="home-recruiter-name">{recruiter.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* E. CLOSING CTA */}
      <section className="home-closing">
        <div className="pyr-shell">
          <h2>Planning your next placement season?</h2>
          <div className="pyr-btn-group">
            <Link to="/contact" className="pyr-btn pyr-btn-apex audit-link">
              Request an audit
            </Link>
            <Link to="/programs" className="pyr-btn pyr-btn-outline-light">
              Explore training tracks
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
