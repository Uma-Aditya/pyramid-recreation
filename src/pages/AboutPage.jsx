import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FOUNDER_DATA } from '../data/pyramidData';
import { MilestoneTimeline } from '../components/MilestoneTimeline';
import { ParallaxCarousel } from '../components/reactbits/ParallaxCarousel';
import { initSectionAnimations, prefersReducedMotion } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

const FOUNDER_CAROUSEL_ITEMS = [
  {
    src: '/images/placement-mentorship.jpg',
    alt: 'Founder Ram S Jeevan mentoring engineering students during a campus session',
    title: 'Founder-Led Campus Mentorship',
    caption: 'Direct guidance with engineering cohorts across partner institutions.',
  },
  {
    src: '/images/campus-collab.jpg',
    alt: 'Students collaborating with instructors during a 240-hour hands-on lab',
    title: '240-Hour Practice-First Workshops',
    caption: '60% hands-on technical labs across 9 branch-specific tracks.',
  },
  {
    src: '/images/architecture-campus.jpg',
    alt: 'Partner university campus courtyard in daylight',
    title: '60+ Partner Institutions',
    caption: 'Long-term institutional transformations across Hyderabad, Pune, and pan-India.',
  },
  {
    src: '/images/edtech-platform.jpg',
    alt: 'GrayMatter Technologies analytics and skill intelligence platform',
    title: '5 Connected EdTech Platforms',
    caption: 'CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee.',
  },
];

gsap.registerPlugin(ScrollTrigger);

export function AboutPage() {
  const rootRef = useRef(null);

  useDocumentMeta(
    'Company Story & Founder | Pyramid Innovations',
    'Company story and Ram S Jeevan, Founder of Pyramid Innovations — 18 years in education, employability, and institutional transformation.'
  );

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;
    const cleanupSections = initSectionAnimations(rootRef.current);

    const ctx = gsap.context(() => {
      // Compact founder portrait 3D perspective + clip-path unfold
      gsap.fromTo(
        '.founder-portrait-anim',
        {
          clipPath: 'inset(12% 4% 12% 4%)',
          rotateX: 10,
          scale: 1.08,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          rotateX: 0,
          scale: 1,
          duration: 1,
          ease: 'power4.out',
          clearProps: 'clipPath,transform',
          scrollTrigger: {
            trigger: '.founder-story-grid',
            start: 'top 85%',
            once: true,
          },
        }
      );

      // Staggered reveal for Company Story + Founder philosophy
      gsap.from('.founder-story-item', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.founder-text-col',
          start: 'top 85%',
          once: true,
        },
      });
    }, rootRef);

    return () => {
      cleanupSections();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* Top Section: Compact Founder Image Left | Heading-First Company Story + Philosophy Right */}
      <section className="pyr-section pyr-light founder-top-sec">
        <div className="pyr-shell founder-story-grid">
          <div className="founder-photo-col">
            <img
              src="/images/placement-mentorship.jpg"
              alt="Ram S Jeevan mentoring engineering graduates"
              width="600"
              height="660"
              fetchPriority="high"
              className="founder-portrait-compact founder-portrait-anim"
            />
          </div>

          <div className="founder-text-col">
            <h1 className="pyr-display founder-page-h1 founder-story-item">
              Our founder, {FOUNDER_DATA.name}
            </h1>
            <p className="founder-page-sub founder-story-item">
              Built course by course to connect campus learning, skill intelligence, and
              career outcomes.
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
              <Link to="/contact" className="pyr-btn pyr-btn-primary">
                Book an institutional audit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Auto-Scrolling Parallax Carousel */}
      <section className="pyr-section pyr-light founder-carousel-sec">
        <div className="pyr-shell">
          <div className="founder-carousel-head" data-anim="lead">
            <h2>Inside Pyramid campuses.</h2>
            <p>
              Founder-led workshops, 240-hour training cohorts, and institutional partnerships.
            </p>
          </div>
          <ParallaxCarousel items={FOUNDER_CAROUSEL_ITEMS} speed={0.5} />
        </div>
      </section>

      {/* Horizontal S-Curve Institutional Milestones */}
      <section className="pyr-section pyr-dark founder-milestones-sec">
        <div className="pyr-shell">
          <div className="s-timeline-head" data-anim="lead">
            <h2>Institutional milestones.</h2>
            <p className="s-timeline-sub">
              From early hands-on student labs to a connected pan-India campus ecosystem.
            </p>
          </div>
          <MilestoneTimeline milestones={FOUNDER_DATA.milestones} />
        </div>
      </section>
    </div>
  );
}
