import React from 'react';
import { Link } from 'react-router-dom';
import { FOUNDER_DATA } from '../data/pyramidData';
import { MilestoneTimeline } from '../components/MilestoneTimeline';

const FOUNDER_CAROUSEL_ITEMS = [
  {
    src: FOUNDER_DATA.portrait,
    alt: FOUNDER_DATA.name,
    position: 'center 4%',
    title: FOUNDER_DATA.name,
    caption: FOUNDER_DATA.role,
  },
  {
    src: '/images/campus-collab.webp',
    alt: 'Students collaborating with instructors during a 240-hour hands-on lab',
    title: '240 hours of training',
    caption: '60% hands-on technical labs across 9 branch-specific tracks.',
  },
  {
    src: '/images/architecture-campus.webp',
    alt: 'Partner university campus courtyard in daylight',
    title: '60+ Partner Institutions',
    caption: 'Partner colleges in Hyderabad, Pune and across India.',
  },
  {
    src: '/images/edtech-platform.webp',
    alt: 'GrayMatter Technologies analytics and skill intelligence platform',
    title: '5 Connected EdTech Platforms',
    caption: 'CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee.',
  },
];



export function AboutPage() {



  return (
    <div>
      {/* Top Section: Compact Founder Image Left | Heading-First Company Story + Philosophy Right */}
      <section className="pyr-section pyr-light founder-top-sec">
        <div className="pyr-shell founder-story-grid">
          <div className="founder-photo-col">
            <img
              src={FOUNDER_DATA.portrait}
              alt={FOUNDER_DATA.name}
              width="756"
              height="1448"
              fetchPriority="high"
              className="founder-portrait-compact founder-portrait-anim"
            />
          </div>

          <div className="founder-text-col">
            <h1 className="pyr-display founder-page-h1 founder-story-item">
              Our founder, {FOUNDER_DATA.name}
            </h1>
            <p className="founder-page-sub founder-story-item">
              Ram S Jeevan has spent 18 years working in education and placements.
            </p>

            <div className="founder-story-body">
              {FOUNDER_DATA.story.map((para) => (
                <p key={para} className="founder-story-item">
                  {para}
                </p>
              ))}
            </div>

            <blockquote className="founder-philosophy founder-story-item">
              <p className="founder-philosophy-quote">&ldquo;{FOUNDER_DATA.quote}&rdquo;</p>
              <footer className="founder-attribution">
                <strong>{FOUNDER_DATA.name}</strong> · {FOUNDER_DATA.role}
              </footer>
            </blockquote>

            <div className="founder-story-item founder-cta-row">
              <Link to="/contact" className="pyr-btn pyr-btn-primary audit-link">
                Request an audit
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pyr-section pyr-light founder-carousel-sec">
        <div className="pyr-shell">
          <div className="founder-carousel-head" data-anim="lead">
            <h2>Our work on campus</h2>
            <p>
              From hands-on workshops to the software colleges use to track student progress.
            </p>
          </div>
          <div className="campus-gallery">
            {FOUNDER_CAROUSEL_ITEMS.map(({ src, alt, position, title, caption }) => (
              <figure key={src}>
                <div className="rb-pcarousel-media">
                  <img className="rb-pcarousel-img" src={src} alt={alt} loading="lazy"
                    style={{ objectPosition: position }} />
                </div>
                <figcaption className="rb-pcarousel-caption">
                  <strong className="rb-pcarousel-title">{title}</strong>
                  <span className="rb-pcarousel-sub">{caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Horizontal S-Curve Institutional Milestones */}
      <section className="pyr-section pyr-dark founder-milestones-sec">
        <div className="pyr-shell">
          <div className="s-timeline-head" data-anim="lead">
            <h2>How Pyramid grew</h2>
            <p className="s-timeline-sub">
              What began in engineering labs now reaches colleges across India.
            </p>
          </div>
          <MilestoneTimeline milestones={FOUNDER_DATA.milestones} />
        </div>
      </section>
    </div>
  );
}
