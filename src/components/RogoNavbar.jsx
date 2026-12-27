import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import CardNav from './CardNav';
import { PyramidLogo } from './PyramidLogo';

const items = [
  {
    label: 'Programs',
    links: [
      { label: 'All Programs', href: '/programs' },
      { label: 'Programs & 240h Method', href: '/programs#ruler' },
      { label: 'Elite AI Batch', href: '/programs#elite' },
    ],
  },
  {
    label: 'Training & Engineering',
    links: [
      { label: 'Product-Based Track', href: '/programs#product' },
      { label: 'Service-Based Track', href: '/programs#service' },
      { label: 'Platforms', href: '/platforms' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { label: 'Founder · Ram S Jeevan', href: '/founder' },
      { label: 'Testimonials', href: '/testimonials' },
      { label: 'Home', href: '/' },
    ],
  },
];

function RouterLink({ href, ...props }) {
  return <Link to={href} {...props} />;
}

const CONTACT_FLIGHT_PATH = 'M 6,27 C 24,10 42,34 64,19 C 86,5 102,31 124,15';

function ContactButtonContent() {
  return (
    <>
      <span className="rogo-contact-label">Contact Us</span>
      <span className="rogo-plane-wrap" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          className="rogo-plane-icon"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 2L11 13" />
          <path d="M22 2L15 22L11 13L2 9L22 2Z" />
        </svg>
      </span>
      <svg
        viewBox="0 0 132 36"
        className="rogo-flight-svg"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path
          className="rogo-flight-trail"
          d={CONTACT_FLIGHT_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <g className="rogo-flight-runner">
          <path
            d="M 8,0 L -6,-5 L -3,0 L -6,5 Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </>
  );
}

export function RogoNavbar({ navLogoRef, introActive }) {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof document === 'undefined') return undefined;

    const updateNavHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--nav-height', `${h}px`);
      }
    };

    updateNavHeight();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateNavHeight) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateNavHeight, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateNavHeight);
    };
  }, [bannerOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div ref={wrapperRef} className="rogo-nav-root">
      {bannerOpen && (
        <div className="rogo-announcement" role="region" aria-label="Announcement">
          <Link to="/contact" className="rogo-announcement-link">
            <span>2026 Institutional Audits &amp; Placement Cohorts</span>
            <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            className="rogo-announcement-close"
            aria-label="Dismiss announcement"
            onClick={() => setBannerOpen(false)}
          >
            ×
          </button>
        </div>
      )}

      <header className={scrolled ? 'rogo-header is-scrolled' : 'rogo-header'}>
        <CardNav
          open={open}
          onOpenChange={setOpen}
          linkComponent={RouterLink}
          logo={
            <PyramidLogo
              ref={navLogoRef}
              style={introActive ? { visibility: 'hidden', opacity: 0 } : { visibility: 'visible', opacity: 1 }}
            />
          }
          logoAlt="Pyramid Innovations Home"
          logoHref="/"
          items={items}
          cta={{ label: <ContactButtonContent />, href: '/contact' }}
          theme="light"
          maxWidth={1160}
          speed={1.25}
          stagger={0.14}
          intro={!introActive}
          secondary={<NavLink to="/founder">Founder</NavLink>}
        />
      </header>
    </div>
  );
}
