import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePhoneLayout } from '../lib/usePhoneLayout';
import CardNav from './CardNav';

const items = [
  {
    label: 'Programs',
    links: [
      { label: 'All Programs', href: '/programs' },
      { label: 'The 240-hour method', href: '/programs#ruler' },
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
      { label: 'Testimonials', href: '/testimonials' },
      { label: 'Free Resources', href: '/#free-resources' },
    ],
  },
];

const desktopSections = [
  { label: 'Programs', links: [...items[0].links.slice(0, 2), items[1].links[2]] },
  { label: 'Training Batches', links: [...items[1].links.slice(0, 2), items[0].links[2]] },
  items[2],
];

function DesktopNavigation({ logo, compact }) {
  const [active, setActive] = useState(null);
  const pinned = useRef(null);
  const timer = useRef();
  const nav = useRef(null);
  const location = useLocation();

  function close() {
    clearTimeout(timer.current);
    pinned.current = null;
    setActive(null);
  }

  useEffect(close, [location]);
  useEffect(() => { if (compact) close(); }, [compact]);
  useEffect(() => {
    const outside = event => {
      if (!nav.current.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('pointerdown', outside);
    };
  }, []);

  return (
    <nav className="desktop-nav" data-home={location.pathname === '/' || undefined} aria-label="Main" ref={nav}
      data-compact={compact || undefined}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && active !== null) {
          nav.current.querySelector('[aria-expanded="true"]')?.focus();
          close();
        }
      }}>
      <Link to="/" className="card-nav__logo" aria-label="Pyramid Innovations Home" onClick={close}>{logo}</Link>
      <div className="desktop-sections" inert={compact}>
        {desktopSections.map(({ label, links }, index) => (
          <div key={label} className="desktop-section"
            onPointerEnter={event => {
              if (event.pointerType !== 'mouse') return;
              clearTimeout(timer.current);
              if (pinned.current !== index) pinned.current = null;
              setActive(index);
            }}
            onPointerLeave={() => {
              if (pinned.current === null) timer.current = setTimeout(close, 160);
            }}>
            <button type="button" aria-expanded={active === index} aria-controls={`section-${index}`}
              onClick={() => {
                if (pinned.current === index) return close();
                clearTimeout(timer.current);
                pinned.current = index;
                setActive(index);
              }}>
              {label}<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
            <div id={`section-${index}`} className="desktop-dropdown" inert={active !== index}>
              {links.map(link => <Link key={link.href} to={link.href} onClick={close}>{link.label}</Link>)}
            </div>
          </div>
        ))}
      </div>
      <Link className="card-nav__cta" inert={compact} to="/contact" onClick={close}><ContactButtonContent /></Link>
    </nav>
  );
}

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
  const phone = usePhoneLayout();
  const logo = <img src="/pyramid-wordmark.svg" width="1537" height="580" alt="Pyramid Innovations" ref={navLogoRef} style={{ visibility: introActive ? 'hidden' : 'visible', opacity: introActive ? 0 : 1 }} />;
  const [bannerOpen, setBannerOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const location = useLocation();

  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (open) return;
    // Measure from the last turning point so tiny trackpad reversals don't toggle the bar.
    let anchor = Math.max(0, window.scrollY);
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      anchor = compact ? Math.max(anchor, y) : Math.min(anchor, y);
      if (y <= 40 || wrapperRef.current?.querySelector(':focus-visible')) {
        setCompact(false);
        anchor = y;
      } else if (!compact && y >= anchor + 64) {
        setCompact(true);
        anchor = y;
      } else if (compact && y <= anchor - 8) {
        setCompact(false);
        anchor = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [compact, open]);
  useEffect(() => setCompact(false), [location, phone, open]);

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof document === 'undefined') return undefined;

    const updateNavHeight = () => {
      const h = Math.round(el.querySelector('.rogo-header').getBoundingClientRect().height);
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
    <div ref={wrapperRef} className="rogo-nav-root"
      onPointerEnter={event => {
        if (compact && !phone && event.pointerType === 'mouse') setCompact(false);
      }} data-compact={compact || undefined}
      onFocus={event => { if (event.target.matches(':focus-visible')) setCompact(false); }}>
      {bannerOpen && (
        <div className="rogo-announcement" role="region" aria-label="Announcement">
          <Link to="/contact" className="rogo-announcement-link">
            <span>2026 audits and placement training</span>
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
        {!phone ? <DesktopNavigation logo={logo} compact={compact} /> : (
        <CardNav
          compact={compact}
          open={open}
          onOpenChange={setOpen}
          linkComponent={RouterLink}
          logo={logo}
          logoAlt="Pyramid Innovations Home"
          logoHref="/"
          items={items}
          cta={{ label: <ContactButtonContent />, href: '/contact' }}
          theme="light"
          maxWidth={1160}
          speed={1.25}
          stagger={0.14}
          intro={!introActive}
        />
        )}
      </header>
    </div>
  );
}
