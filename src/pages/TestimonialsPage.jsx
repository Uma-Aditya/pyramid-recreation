import { usePhoneLayout } from '../lib/usePhoneLayout';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PARTNER_INSTITUTIONS, RECRUITER_PARTNERS } from '../data/pyramidData';
import { BlurText } from '../components/reactbits/BlurText';
import { TypingHeadline } from '../components/reactbits/TypingHeadline';
import { CountUp } from '../components/reactbits/CountUp';
import { PhotoStack } from '../components/reactbits/PhotoStack';
import { OptionWheel } from '../components/reactbits/OptionWheel';
import { CollegePhotoStack } from '../components/reactbits/CollegePhotoStack';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const STACK_PICTURES = [
  {
    src: '/images/placement-mentorship.jpg',
    alt: 'Placement mentorship session with engineering students',
    tag: 'Campus Mentorship',
    title: 'Live Cohort Mentoring & Mock Panels',
    caption: 'Direct technical and HR readiness reviews with engineering cohorts.',
  },
  {
    src: '/images/campus-collab.jpg',
    alt: 'Students collaborating during a 240-hour hands-on lab',
    tag: '240h Method',
    title: '60% Hands-On Technical Labs',
    caption: 'Branch-aligned full-stack, DSA, and AI engineering workshops.',
  },
  {
    src: '/images/architecture-campus.jpg',
    alt: 'Partner university campus architecture in daylight',
    tag: 'Partner Campuses',
    title: '19+ Core Academic Partnerships',
    caption: 'Multi-semester capability building across Hyderabad, Bengaluru, and pan-India.',
  },
  {
    src: '/images/edtech-platform.jpg',
    alt: 'GrayMatter Technologies connected EdTech platform workspace',
    tag: 'EdTech Stack',
    title: 'Diagnostic Skill & Drive Intelligence',
    caption: 'Unified readiness tracking from first-year foundation to offer conversion.',
  },
  {
    src: '/images/previews/placeeazee.png',
    alt: 'PlaceeaZee AI interview simulation platform preview',
    tag: 'PlaceeaZee',
    title: 'Company-Pattern AI Mock Interviews',
    caption: 'Structured interview drills calibrated to product and service hiring rounds.',
  },
  {
    src: '/images/previews/competenzee.png',
    alt: 'CompetenZee skill diagnostics platform preview',
    tag: 'CompetenZee',
    title: 'Cohort Competency Heatmaps',
    caption: 'Actionable placement-cell visibility into coding and aptitude gaps.',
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
        src: '/images/placement-mentorship.jpg',
        alt: 'CVR College of Engineering placement mentorship cohort',
        label: 'Live Mock Panels',
      },
      {
        src: '/images/previews/competenzee.png',
        alt: 'CVR College CompetenZee skill diagnostic heatmaps',
        label: 'CompetenZee Diagnostics',
      },
      {
        src: '/images/campus-collab.jpg',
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
        src: '/images/campus-collab.jpg',
        alt: 'KL University hands-on 240h engineering workshop',
        label: '240h Engineering Labs',
      },
      {
        src: '/images/previews/campusezee.png',
        alt: 'KL University CampusEZee workflow integration',
        label: 'CampusEZee Tracking',
      },
      {
        src: '/images/architecture-campus.jpg',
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
        src: '/images/edtech-platform.jpg',
        alt: 'NIET Elite AI Batch and platform workspace',
        label: 'Elite AI Batch',
      },
      {
        src: '/images/previews/placeeazee.png',
        alt: 'NIET PlaceeaZee AI interview simulation',
        label: 'PlaceeaZee AI Rounds',
      },
      {
        src: '/images/placement-mentorship.jpg',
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
        src: '/images/architecture-campus.jpg',
        alt: 'Guru Nanak University campus partnership',
        label: 'Partner Campus',
      },
      {
        src: '/images/previews/campusezee.png',
        alt: 'Guru Nanak University CampusEZee operations',
        label: 'CampusEZee ERP',
      },
      {
        src: '/images/edtech-platform.jpg',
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
        src: '/images/previews/placeeazee.png',
        alt: 'St. Joseph Engineering College interview mastery workflow',
        label: 'Interview Mastery',
      },
      {
        src: '/images/placement-mentorship.jpg',
        alt: 'St. Joseph Engineering College placement panel',
        label: '5-Stage Mentorship',
      },
      {
        src: '/images/previews/competenzee.png',
        alt: 'St. Joseph Engineering College CompetenZee analytics',
        label: 'Readiness Benchmarks',
      },
    ],
  },
];

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Partners' },
  { id: 'training', label: '240h Training' },
  { id: 'edtech', label: 'EdTech Stack' },
  { id: 'placements', label: 'Placements' },
];

const ROTATING_OUTCOMES = [
  'placement readiness.',
  'product engineering.',
  'interview conversion.',
  'campus outcomes.',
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
  const phone = usePhoneLayout();
  const rootRef = useRef(null);
  const storiesTrackRef = useRef(null);
  const lastScrollIdxRef = useRef(0);
  const manualSelectLockRef = useRef(0);

  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [activeFilter, setActiveFilter] = useState('all');
  const { hash } = useLocation();
  const [viewMode, setViewMode] = useState(hash === '#institutions' ? 'grid' : 'stack');

  // The route can finish loading after the app's initial anchor lookup.
  useEffect(() => {
    if (hash !== '#institutions') return;
    setViewMode('grid');
    const frame = requestAnimationFrame(() => document.getElementById('institutions')?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [deckDirection, setDeckDirection] = useState(1);

  useDocumentMeta(
    'Partner Testimonials & Campus Outcomes | Pyramid Innovations',
    'Institutional outcomes, campus photography, and partner voices across 19+ colleges and universities using Pyramid Innovations.'
  );

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return undefined;
    const cleanup = initSectionAnimations(rootRef.current);
    return () => cleanup?.();
  }, []);

  // Sync sticky scroll progress on desktop with the OptionWheel + 3-photo stack
  useEffect(() => {
    const trackEl = storiesTrackRef.current;
    if (!trackEl || typeof window === 'undefined') return undefined;

    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 640px)');
    let rafId = null;

    const syncFromScroll = () => {
      rafId = null;
      if (!mq.matches || performance.now() < manualSelectLockRef.current) return;

      const navH =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
        ) || 104;
      const stageH = window.innerHeight - navH;
      const scrollable = trackEl.offsetHeight - stageH;
      if (scrollable <= 10) return;

      const rect = trackEl.getBoundingClientRect();
      if (rect.top > navH || rect.bottom < window.innerHeight - 1) return;

      const raw = (navH - rect.top) / scrollable;
      const progress = Math.max(0, Math.min(1, raw));
      const nextIdx = Math.min(
        FEATURED_STORIES.length - 1,
        Math.round(progress * (FEATURED_STORIES.length - 1))
      );

      if (nextIdx !== lastScrollIdxRef.current) {
        lastScrollIdxRef.current = nextIdx;
        setActiveStoryIdx(nextIdx);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncFromScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleWheelChange = (_, idx) => {
    lastScrollIdxRef.current = idx;
    manualSelectLockRef.current = performance.now() + 500;
    setActiveStoryIdx(idx);

    const trackEl = storiesTrackRef.current;
    if (
      trackEl &&
      window.matchMedia('(min-width: 1024px) and (min-height: 640px)').matches
    ) {
      const navH =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
        ) || 104;
      const stageH = window.innerHeight - navH;
      const scrollable = trackEl.offsetHeight - stageH;
      if (scrollable > 10) {
        const trackTop = window.scrollY + trackEl.getBoundingClientRect().top;
        const targetY =
          trackTop - navH + (idx / Math.max(1, FEATURED_STORIES.length - 1)) * scrollable;
        window.scrollTo({
          top: targetY,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    }
  };

  const instByShort = useMemo(() => {
    const map = new Map();
    PARTNER_INSTITUTIONS.forEach((inst) => map.set(inst.short, inst));
    return map;
  }, []);

  const wheelItems = useMemo(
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
    <div ref={rootRef} className="testimonials-page">
      {/* A. HERO — Dark Pine Surface + BlurText + RotatingText + CountUp + PhotoStack */}
      <section className="pyr-section pyr-dark testimonials-hero">
        <div className="pyr-shell pyr-grid testimonials-hero-grid">
          <div className="testimonials-hero-copy">
            <h1 className="testimonials-hero-title">
              <BlurText
                text="Campus voices on"
                as="span"
                animateBy="words"
                delay={44}
                className="testimonials-hero-title-main"
              />
              <TypingHeadline
                phrases={ROTATING_OUTCOMES}
                interval={88}
                eraseSpeed={48}
                holdMs={2400}
                pauseAfterErase={320}
                className="testimonials-hero-rotating"
              />
            </h1>
            <p className="testimonials-hero-lead" data-anim="lead">
              Explore verified institutional stories, placement-cell outcomes, and live
              cohort moments across the universities and engineering colleges we partner with.
            </p>

            <div className="testimonials-hero-metrics" data-anim="lead">
              <div className="testimonials-metric">
                <strong>
                  <CountUp to={PARTNER_INSTITUTIONS.length} suffix="+" duration={1000} />
                </strong>
                <span>Partner Campuses</span>
              </div>
              <div className="testimonials-metric">
                <strong>
                  <CountUp to={240} suffix="h" duration={1150} />
                </strong>
                <span>Practice-First Tracks</span>
              </div>
              <div className="testimonials-metric">
                <strong>
                  <CountUp to={RECRUITER_PARTNERS.length} suffix="+" duration={950} />
                </strong>
                <span>Hiring Enterprises</span>
              </div>
            </div>

            <div className="pyr-btn-group testimonials-hero-actions" data-anim="lead">
              <a href="#campus-stories" className="pyr-btn pyr-btn-apex">
                Explore campus stories
              </a>
              <Link to="/contact" className="pyr-btn pyr-btn-outline-light">
                Book an institutional audit
              </Link>
            </div>
          </div>

          <div className="testimonials-hero-stack-col">
            <PhotoStack cards={STACK_PICTURES} />
          </div>
        </div>
      </section>

      {/* B. SYNCHRONIZED PINNED OPTION WHEEL + 3-PHOTO STACK */}
      <section
        id="campus-stories"
        ref={storiesTrackRef}
        className="pyr-light testimonials-index-section"
      >
        <div className="testimonials-index-sticky">
          <div className="pyr-shell pyr-grid">
            <div className="testimonials-wheel-layout">
              <div className="testimonials-wheel-col">
                <div className="testimonials-index-head" data-anim="lead">
                  <h2>Measured impact, campus by campus.</h2>
                  <p className="testimonials-section-sub">
                    {phone ? 'Choose a campus, then tap its photos to explore the story.' :
                      'Scroll, drag, or click the wheel to inspect each campus’s three-photo stack and verified outcomes.'}
                  </p>
                </div>

                {phone ? (
                  <select className="campus-picker" aria-label="Partner college" value={activeStoryIdx}
                    onChange={event => handleWheelChange(null, Number(event.target.value))}>
                    {wheelItems.map(({ label, value }, idx) => (
                      <option key={value} value={idx}>{label}</option>
                    ))}
                  </select>
                ) : (
                  <OptionWheel
                    items={wheelItems}
                    value={activeStoryIdx}
                    onChange={handleWheelChange}
                    side="left"
                    draggable={true}
                    loop={false}
                    blur={1.2}
                    fade={0.65}
                    fontSize={25}
                    spacing={56}
                    curve={280}
                    tilt={9}
                    smoothing={0.14}
                    ariaLabel="Partner colleges"
                  />
                )}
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
            <h2 id="partner-outcomes-title">What changed on campus.</h2>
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
            <h2>Hiring benchmarks aligned to 16+ enterprises.</h2>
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
          <h2>Ready to build your campus outcome story?</h2>
          <div className="pyr-btn-group">
            <Link to="/contact" className="pyr-btn pyr-btn-apex audit-link">
              Book an institutional audit
            </Link>
            <Link to="/programs" className="pyr-btn pyr-btn-outline-light">
              Explore 240h programs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
