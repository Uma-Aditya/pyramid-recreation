import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AiBrain01Icon,
  Briefcase02Icon,
  Building03Icon,
  CodeIcon,
  Layers01Icon,
  Rocket01Icon,
  Settings02Icon,
  UserCircleIcon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import BranchedMenu from './BranchedMenu';
import { PyramidLogo } from './PyramidLogo';

const PROGRAMS_MENU = [
  { label: 'Programs & 240h Method', to: '/programs#ruler' },
  { label: 'Product-Based Track', to: '/programs#product' },
  { label: 'Service-Based Track', to: '/programs#service' },
  { label: 'Elite AI Batch', to: '/programs#elite' },
];

const RESOURCES_MENU = [
  { label: 'Founder · Ram S Jeevan', to: '/founder' },
  { label: 'Testimonials', to: '/testimonials' },
  { label: 'Contact Us', to: '/contact' },
];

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
  const [openMenu, setOpenMenu] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapperRef = useRef(null);
  const closeTimerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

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

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpenHover = (menu) => {
    cancelClose();
    setHoveredIdx(null);
    setOpenMenu(menu);
  };

  const handleLeaveHeader = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
      setHoveredIdx(null);
    }, 120);
  };

  const isDrawerOpen = openMenu !== null;
  const activeItems = openMenu === 'programs' ? PROGRAMS_MENU : RESOURCES_MENU;

  const go = (to) => {
    setOpenMenu(null);
    setMobileOpen(false);
    navigate(to);
  };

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

      <header
        onMouseEnter={cancelClose}
        onMouseLeave={handleLeaveHeader}
        className={`rogo-header ${scrolled ? 'is-scrolled' : ''} ${
          isDrawerOpen ? 'is-drawer-open' : ''
        }`}
      >
        <div className="rogo-header-inner">
          <Link
            to="/"
            className="nav-logo-link"
            aria-label="Pyramid Innovations Home"
            onClick={() => setOpenMenu(null)}
          >
            <PyramidLogo
              ref={navLogoRef}
              masked={false}
              style={
                introActive
                  ? { visibility: 'hidden', opacity: 0 }
                  : { visibility: 'visible', opacity: 1 }
              }
            />
          </Link>

          <nav className="rogo-center-nav" aria-label="Primary">
            <button
              type="button"
              className={`rogo-nav-pill ${
                openMenu === 'programs' || location.pathname === '/programs' ? 'is-active' : ''
              }`}
              aria-expanded={openMenu === 'programs'}
              onMouseEnter={() => handleOpenHover('programs')}
              onClick={() => go('/programs')}
            >
              <span>Programs</span>
              <span
                className={`rogo-chevron ${openMenu === 'programs' ? 'is-rotated' : ''}`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>

            <Link
              to="/platforms"
              className={`rogo-nav-pill ${location.pathname === '/platforms' ? 'is-active' : ''}`}
              onMouseEnter={() => {
                cancelClose();
                setOpenMenu(null);
              }}
            >
              Platforms
            </Link>

            <button
              type="button"
              className={`rogo-nav-pill ${
                openMenu === 'resources' || location.pathname === '/founder'
                  ? 'is-active'
                  : ''
              }`}
              aria-expanded={openMenu === 'resources'}
              onMouseEnter={() => handleOpenHover('resources')}
              onClick={() =>
                setOpenMenu((prev) => (prev === 'resources' ? null : 'resources'))
              }
            >
              <span>Resources</span>
              <span
                className={`rogo-chevron ${openMenu === 'resources' ? 'is-rotated' : ''}`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>
          </nav>

          <div className="rogo-right-actions">
            <Link
              to="/founder"
              className={`rogo-nav-pill rogo-hide-mobile ${
                location.pathname === '/founder' ? 'is-active' : ''
              }`}
            >
              Founder
            </Link>
            <Link to="/contact" className="rogo-cta-pill rogo-contact-cta rogo-hide-mobile">
              <ContactButtonContent />
            </Link>

            <button
              type="button"
              className="rogo-mobile-btn"
              aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <span className={`rogo-ham-line ${mobileOpen ? 'is-open-top' : ''}`} />
              <span className={`rogo-ham-line ${mobileOpen ? 'is-open-bot' : ''}`} />
            </button>
          </div>
        </div>

        <div
          className={`rogo-mega-drawer ${isDrawerOpen ? 'is-open' : ''}`}
          role="region"
          aria-label="Submenu"
          aria-hidden={!isDrawerOpen}
        >
          <div className="rogo-mega-inner">
            <div className="rogo-mega-label">
              {openMenu === 'programs' ? 'Training & Engineering' : 'Insights & Institution'}
            </div>
            <div className="rogo-mega-grid" onMouseLeave={() => setHoveredIdx(null)}>
              {activeItems.map((item, idx) => (
                <Link
                  key={item.label}
                  to={item.to}
                  tabIndex={isDrawerOpen ? 0 : -1}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setOpenMenu(null)}
                  style={{ transitionDelay: isDrawerOpen ? `${idx * 35}ms` : '0ms' }}
                  className={`rogo-mega-link ${
                    hoveredIdx !== null && hoveredIdx !== idx ? 'is-dimmed' : ''
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="rogo-mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <BranchedMenu
            className="rogo-mobile-branched"
            color="#f6f3ec"
            accentColor="#a7e3be"
            lineColor="#3b614b"
            width={340}
            rowHeight={40}
            fontSize={15}
            defaultOpen={[0, 1]}
            defaultActive={location.pathname}
            items={[
              {
                label: 'Programs',
                children: [
                  { value: '/programs#ruler', label: 'Programs & 240h Method', icon: Rocket01Icon },
                  { value: '/programs#product', label: 'Product-Based Track', icon: CodeIcon },
                  { value: '/programs#service', label: 'Service-Based Track', icon: Briefcase02Icon },
                  { value: '/programs#elite', label: 'Elite AI Batch', icon: AiBrain01Icon },
                ],
              },
              {
                label: 'Platforms',
                children: [
                  { value: '/platforms', label: 'EdTech Stack Overview', icon: Layers01Icon },
                  { value: '/platforms#campusezee', label: 'CampusEZee & Edvanta', icon: Building03Icon },
                  { value: '/platforms#employability', label: 'CompetenZee · FluenZee · PlaceeaZee', icon: Settings02Icon },
                ],
              },
              { value: '/founder', label: 'Founder · Ram S Jeevan', icon: UserCircleIcon },
              { value: '/contact', label: 'Contact Us', icon: Mail01Icon },
            ]}
            onSelect={(value) => {
              const path = value.split('#')[0];
              setMobileOpen(false);
              navigate(path);
            }}
          />

          <div className="rogo-mobile-footer">
            <Link
              to="/contact"
              className="rogo-cta-pill rogo-contact-cta rogo-cta-full"
              onClick={() => setMobileOpen(false)}
            >
              <ContactButtonContent />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
