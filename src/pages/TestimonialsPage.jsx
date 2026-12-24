import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PARTNER_INSTITUTIONS, RECRUITER_PARTNERS } from '../data/pyramidData';
import { BlurText } from '../components/reactbits/BlurText';
import { PhotoStack } from '../components/reactbits/PhotoStack';
import ScrollStack, { ScrollStackItem } from '../components/reactbits/ScrollStack';
import { ParallaxCarousel } from '../components/reactbits/ParallaxCarousel';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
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
  {
    src: '/images/previews/campusezee.png',
    alt: 'CampusEZee institutional workflow platform preview',
    tag: 'CampusEZee',
    title: 'Unified Campus & Placement Operations',
    caption: 'Connecting admissions, LMS tracking, and placement-cell workflows.',
  },
];

const FEATURED_STORIES = [
  {
    short: 'CVR',
    photo: '/images/placement-mentorship.jpg',
    photoAlt: 'CVR College of Engineering placement mentorship cohort',
    quote:
      'Weekly cohort readiness tracking and company-pattern mock rounds noticeably lifted our coding-round conversion across product and IT drives.',
    role: 'Training & Placement Cell · Hyderabad',
    theme: 'is-theme-pine',
  },
  {
    short: 'KLU',
    photo: '/images/campus-collab.jpg',
    photoAlt: 'KL University hands-on 240h engineering workshop',
    quote:
      'Structured 240-hour tracks paired with CompetenZee diagnostics gave faculty and students clear benchmarks before every hiring season.',
    role: 'Academic & Employability Leadership',
    theme: 'is-theme-teal',
  },
  {
    short: 'NIET',
    photo: '/images/edtech-platform.jpg',
    photoAlt: 'NIET Elite AI Batch and PlaceeaZee mock interview training',
    quote:
      'Applied AI builds and PlaceeaZee simulations bridged the gap between classroom theory and live product-engineering interviews.',
    role: 'Engineering Career Readiness · Greater Noida',
    theme: 'is-theme-terracotta',
  },
  {
    short: 'GNU',
    photo: '/images/architecture-campus.jpg',
    photoAlt: 'Guru Nanak University campus partnership',
    quote:
      'Connecting CampusEZee workflows with FluenZee communication labs gave us end-to-end visibility from enrolment through final placement.',
    role: 'Institutional Operations · Hyderabad',
    theme: 'is-theme-sand',
  },
  {
    short: 'SJ',
    photo: '/images/previews/placeeazee.png',
    photoAlt: 'St. Joseph Engineering College interview mastery workflow',
    quote:
      'The five-stage progression from aptitude reset to mock panels helped students enter live campus drives with measurable confidence.',
    role: 'Placement & Career Guidance · Mangaluru',
    theme: 'is-theme-pine',
  },
];

const CAROUSEL_PHOTOS = [
  {
    src: '/images/placement-mentorship.jpg',
    alt: 'Mentorship session with engineering students',
    title: 'Cohort Mentorship',
    caption: 'Live technical feedback and placement readiness reviews.',
  },
  {
    src: '/images/campus-collab.jpg',
    alt: 'Collaborative campus lab session',
    title: 'Applied Coding Labs',
    caption: '60% hands-on engineering practice across core tracks.',
  },
  {
    src: '/images/architecture-campus.jpg',
    alt: 'Partner university campus grounds',
    title: 'Multi-Campus Delivery',
    caption: 'Consistent execution across 19+ partner institutions.',
  },
  {
    src: '/images/edtech-platform.jpg',
    alt: 'Connected EdTech platform analytics',
    title: 'EdTech Integration',
    caption: 'Real-time cohort diagnostics and drive tracking.',
  },
  {
    src: '/images/previews/campusezee.png',
    alt: 'CampusEZee platform interface',
    title: 'CampusEZee',
    caption: 'Institutional ERP & placement workflow alignment.',
  },
  {
    src: '/images/previews/competenzee.png',
    alt: 'CompetenZee platform interface',
    title: 'CompetenZee',
    caption: 'Skill-gap mapping before recruitment drives begin.',
  },
  {
    src: '/images/previews/placeeazee.png',
    alt: 'PlaceeaZee platform interface',
    title: 'PlaceeaZee',
    caption: 'AI-driven technical and HR interview simulations.',
  },
];

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Partners' },
  { id: 'training', label: '240h Training' },
  { id: 'edtech', label: 'EdTech Stack' },
  { id: 'placements', label: 'Placements' },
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

export function TestimonialsPage() {
  const rootRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('all');

  useDocumentMeta(
    'Partner Testimonials & Campus Outcomes | Pyramid Innovations',
    'Institutional outcomes, campus photography, and partner voices across 19+ colleges and universities using Pyramid Innovations.'
  );

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return undefined;
    const cleanup = initSectionAnimations(rootRef.current);
    return () => cleanup?.();
  }, []);

  const instByShort = useMemo(() => {
    const map = new Map();
    PARTNER_INSTITUTIONS.forEach((inst) => map.set(inst.short, inst));
    return map;
  }, []);

  const filteredInstitutions = useMemo(() => {
    if (activeFilter === 'all') return PARTNER_INSTITUTIONS;
    return PARTNER_INSTITUTIONS.filter((inst) =>
      classifyPartner(inst).includes(activeFilter)
    );
  }, [activeFilter]);

  return (
    <div ref={rootRef} className="testimonials-page">
      {/* A. HERO — BlurText + Interactive PhotoStack */}
      <section className="pyr-section pyr-pine testimonials-hero">
        <div className="pyr-shell pyr-grid testimonials-hero-grid">
          <div className="testimonials-hero-copy">
            <span className="pyr-eyebrow">Partner Testimonials</span>
            <BlurText
              text="Voices from partner campuses & hiring cohorts."
              as="h1"
              animateBy="words"
              delay={48}
              className="testimonials-hero-title"
            />
            <p className="testimonials-hero-lead" data-anim="lead">
              Explore campus stories, placement-cell outcomes, and live cohort moments
              across the universities and engineering colleges we partner with.
            </p>
            <div className="testimonials-hero-metrics" data-anim="lead">
              <div className="testimonials-metric">
                <strong>{PARTNER_INSTITUTIONS.length}+</strong>
                <span>Partner Campuses</span>
              </div>
              <div className="testimonials-metric">
                <strong>240h</strong>
                <span>Practice-First Tracks</span>
              </div>
              <div className="testimonials-metric">
                <strong>{RECRUITER_PARTNERS.length}+</strong>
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

      {/* B. SCROLLSTACK — Sticky Header + Picture-Backed Institutional Story Deck */}
      <section id="campus-stories" className="pyr-section pyr-pine testimonials-stack-section">
        <div className="pyr-shell pyr-grid">
          <div className="testimonials-stack-head" data-anim="lead">
            <span className="pyr-eyebrow">Institutional Stories</span>
            <h2>Measured impact, campus by campus.</h2>
            <p className="home-proof-sub">
              Scroll to stack through verified outcomes, campus photography, and cohort feedback.
            </p>
          </div>

          <div className="home-proof-deck-wrap">
            <ScrollStack
              useWindowScroll
              smoothScroll={false}
              itemDistance={72}
              itemStackDistance={22}
              stackPosition="34%"
              itemScale={0.04}
              baseScale={0.86}
              dimAmount={0.12}
              tiltAmount={3.5}
              rotationAmount={1.2}
              holdDistance={120}
            >
              {FEATURED_STORIES.map((story, idx) => {
                const inst = instByShort.get(story.short);
                return (
                  <ScrollStackItem
                    key={story.short}
                    itemClassName={`stack3d-card testimonials-story-card ${story.theme}`}
                  >
                    <div className="testimonials-story-layout">
                      <div className="testimonials-story-media">
                        <img
                          src={story.photo}
                          alt={story.photoAlt}
                          loading="lazy"
                          decoding="async"
                          className="testimonials-story-photo"
                        />
                        {inst?.logo && (
                          <span className="testimonials-story-badge">
                            <img
                              src={inst.logo}
                              alt={`${inst.name} logo`}
                              className="testimonials-story-logo"
                            />
                          </span>
                        )}
                      </div>

                      <div className="testimonials-story-body">
                        <div className="testimonials-story-top">
                          <span className="testimonials-story-org">
                            {inst?.name || story.short}
                          </span>
                          <span className="stack3d-index">
                            {String(idx + 1).padStart(2, '0')} / 0{FEATURED_STORIES.length}
                          </span>
                        </div>
                        <blockquote className="testimonials-story-quote">
                          &ldquo;{story.quote}&rdquo;
                        </blockquote>
                        <div className="testimonials-story-footer">
                          <span className="testimonials-story-role">{story.role}</span>
                          {inst?.courses && (
                            <div className="testimonials-story-pills">
                              {inst.courses.map((course) => (
                                <span key={course} className="testimonials-story-pill">
                                  {course}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </ScrollStackItem>
                );
              })}
            </ScrollStack>
          </div>
        </div>
      </section>

      {/* C. PARALLAX CAROUSEL — All Campus & Platform Pictures */}
      <section className="pyr-section pyr-light testimonials-carousel-section">
        <div className="pyr-shell pyr-grid">
          <div className="testimonials-section-head" data-anim="lead">
            <span className="pyr-eyebrow">In Practice</span>
            <h2>Inside the cohorts, labs, and platforms.</h2>
            <p className="testimonials-section-sub">
              Drag or pause the stream to inspect campus workshops and platform interfaces.
            </p>
          </div>
        </div>
        <div className="testimonials-carousel-wrap">
          <ParallaxCarousel items={CAROUSEL_PHOTOS} speed={0.48} />
        </div>
      </section>

      {/* D. SPOTLIGHT GRID — Filterable Institutional Impact Cards */}
      <section className="pyr-section pyr-light testimonials-voices-section">
        <div className="pyr-shell pyr-grid">
          <div className="testimonials-voices-head" data-anim="lead">
            <div>
              <span className="pyr-eyebrow">All Partner Outcomes</span>
              <h2>Every campus partnership, documented.</h2>
            </div>
            <div className="testimonials-filter-row" role="tablist" aria-label="Filter partner outcomes">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === opt.id}
                  onClick={() => setActiveFilter(opt.id)}
                  className={`testimonials-filter-btn ${
                    activeFilter === opt.id ? 'is-active' : ''
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="testimonials-voices-grid">
            {filteredInstitutions.map((inst) => (
              <SpotlightCard
                key={inst.short}
                className="testimonials-voice-card"
                spotlightColor="rgba(21, 61, 45, 0.10)"
                data-anim="card"
              >
                <div className="testimonials-voice-head">
                  <span
                    className={`home-partner-logo ${inst.logo ? 'has-image' : ''}`}
                    aria-hidden={inst.logo ? undefined : 'true'}
                  >
                    {inst.logo ? (
                      <img
                        src={inst.logo}
                        alt={`${inst.name} logo`}
                        className="home-partner-logo-img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      inst.short
                    )}
                  </span>
                  <div className="testimonials-voice-title-wrap">
                    <h3>{inst.name}</h3>
                    <span>{inst.city}</span>
                  </div>
                </div>
                <p className="testimonials-voice-desc">{inst.improvement}</p>
                <div className="testimonials-voice-tags">
                  {inst.courses.map((course) => (
                    <span key={course} className="testimonials-voice-tag">
                      {course}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* E. CLOSING CTA */}
      <section className="home-closing">
        <div className="pyr-shell">
          <h2>Ready to build your campus outcome story?</h2>
          <div className="pyr-btn-group">
            <Link to="/contact" className="pyr-btn pyr-btn-apex">
              Book an institutional audit
            </Link>
            <Link to="/programs" className="pyr-btn pyr-btn-outline">
              Explore 240h programs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
