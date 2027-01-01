import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONTACT_INFO } from '../data/pyramidData';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const FOOTER_GROUPS = [
  {
    id: 'explore',
    title: 'Explore',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Programs and curriculum', to: '/programs' },
      { label: 'EdTech Platforms', to: '/platforms' },
      { label: 'Partner Testimonials', to: '/testimonials' },
    ],
  },
  {
    id: 'company',
    title: 'Company',
    links: [
      { label: 'Company Story & Founder', to: '/founder' },
      { label: 'Request an audit', to: '/contact' },
    ],
  },
];

export function Footer({ introActive = false }) {
  const footerRef = useRef(null);
  const innerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const { pathname } = useLocation();
  const [openGroup, setOpenGroup] = useState(null);

  useEffect(() => {
    if (introActive) return undefined;
    const archEl = document.querySelector('.pyr-footer-arch-svg');
    if (prefersReducedMotion()) {
      if (archEl) archEl.style.transform = 'scaleY(0)';
      return undefined;
    }

    // Drive the n-shape arch directly from remaining distance to document bottom
    // so lazy chunks, pin-spacers, and dynamic accordions can never desync it.
    let archRaf = 0;
    const updateArch = () => {
      archRaf = 0;
      if (!archEl || !footerRef.current) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const remaining = Math.max(0, maxScroll - window.scrollY);
      const footerH = Math.max(180, footerRef.current.offsetHeight || 420);
      const p = Math.min(1, Math.max(0, remaining / footerH));
      archEl.style.transform = `scaleY(${p.toFixed(4)})`;
    };

    const scheduleArch = () => {
      if (!archRaf) archRaf = requestAnimationFrame(updateArch);
    };

    updateArch();
    window.addEventListener('scroll', scheduleArch, { passive: true });
    window.addEventListener('resize', scheduleArch, { passive: true });

    if (matchMedia('(max-width: 767px)').matches || !footerRef.current || !innerRef.current || !wordmarkRef.current) {
      return () => {
        if (archRaf) cancelAnimationFrame(archRaf);
        window.removeEventListener('scroll', scheduleArch);
        window.removeEventListener('resize', scheduleArch);
      };
    }

    const curtain = document.querySelector('.page-content-curtain');
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const footerScrollTrigger = {
        trigger: curtain || footerRef.current,
        start: 'bottom bottom',
        end: () => `+=${footerRef.current?.offsetHeight || 520}`,
        scrub: true,
        invalidateOnRefresh: true,
      };

      mm.add('(min-width: 768px)', () => {
        gsap.fromTo(
          innerRef.current,
          { yPercent: -10 },
          {
            yPercent: 0,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: footerScrollTrigger,
          }
        );

        gsap.fromTo(
          wordmarkRef.current,
          { yPercent: 14 },
          {
            yPercent: 0,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: footerScrollTrigger,
          }
        );
      });
    }, footerRef);

    let ro = null;
    if (curtain && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        scheduleArch();
        requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      ro.observe(curtain);
    }

    const t1 = window.setTimeout(() => {
      updateArch();
      ScrollTrigger.refresh();
    }, 150);
    const t2 = window.setTimeout(() => {
      updateArch();
      ScrollTrigger.refresh();
    }, 600);

    return () => {
      if (archRaf) cancelAnimationFrame(archRaf);
      window.removeEventListener('scroll', scheduleArch);
      window.removeEventListener('resize', scheduleArch);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (ro) ro.disconnect();
      mm.revert();
      ctx.revert();
    };
  }, [pathname, introActive]);

  const toggleGroup = (id) => {
    setOpenGroup((prev) => (prev === id ? null : id));
  };

  return (
    <footer ref={footerRef} className="pyr-footer">
      <div ref={innerRef} className="pyr-footer-inner">
        <div className="pyr-shell">
          <div className="pyr-footer-grid">
            <div className="pyr-footer-summary">
              <p className="pyr-footer-tagline">
                Pyramid Innovations
              </p>
              <p className="pyr-footer-desc">
                We help colleges plan training, assess student skills and prepare for campus hiring.
              </p>
              <div style={{ marginTop: '1rem' }}>
                <Link to="/contact" className="pyr-btn pyr-btn-apex audit-link">
                  Request an audit
                </Link>
              </div>
            </div>

            {FOOTER_GROUPS.map((group) => {
              const isOpen = openGroup === group.id;
              return (
                <div key={group.id} className={`pyr-footer-col ${isOpen ? 'is-open' : ''}`}>
                  <h2 className="pyr-footer-heading">
                    <button
                      type="button"
                      className="pyr-footer-col-btn"
                      aria-expanded={isOpen}
                      onClick={() => toggleGroup(group.id)}
                    >
                      <span>{group.title}</span>
                      <span className="pyr-footer-plus" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    <span className="pyr-footer-col-title">{group.title}</span>
                  </h2>
                  <ul className="pyr-footer-list" role="list">
                    {group.links.map((item) => (
                      <li key={item.to}>
                        <Link to={item.to}>{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            <div className={`pyr-footer-col ${openGroup === 'reach' ? 'is-open' : ''}`}>
              <h2 className="pyr-footer-heading">
                <button
                  type="button"
                  className="pyr-footer-col-btn"
                  aria-expanded={openGroup === 'reach'}
                  onClick={() => toggleGroup('reach')}
                >
                  <span>Reach Us</span>
                  <span className="pyr-footer-plus" aria-hidden="true">
                    {openGroup === 'reach' ? '−' : '+'}
                  </span>
                </button>
                <span className="pyr-footer-col-title">Reach Us</span>
              </h2>
              <ul className="pyr-footer-list" role="list">
                <li>
                  <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
                </li>
                <li>
                  <a href="tel:+917095825290">{CONTACT_INFO.phone}</a>
                </li>
                <li>{CONTACT_INFO.locations}</li>
              </ul>
            </div>
          </div>

          <div className="pyr-footer-bottom">
            <span>© {new Date().getFullYear()} Pyramid Innovations. All rights reserved.</span>
            <nav className="footer-profiles" aria-label="Pyramid Innovations social profiles">
              {Object.entries(CONTACT_INFO.profiles).map(([label, url]) => (
                <a key={label} href={url} rel="me noopener noreferrer" target="_blank">
                  <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    {label === 'LinkedIn' ? (
                      <path d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 8v9h3v-9Zm1.5-5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10 10v9h3v-4.6c0-2.7 3-2.9 3 0V19h3v-5.5c0-4.2-4.5-4.6-6-2.5v-1Z" fillRule="evenodd" />
                    ) : (
                      <>
                        <rect x="2" y="2" width="20" height="20" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
                        <circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" strokeWidth="2" />
                        <circle cx="18" cy="6" r="1.25" />
                      </>
                    )}
                  </svg>
                  {label}
                </a>
              ))}
            </nav>
            <span>Hyderabad · Pune · Pan-India</span>
          </div>
        </div>

        <div ref={wordmarkRef} className="pyr-footer-wordmark" aria-hidden="true">
          PYRAMID
        </div>
      </div>
    </footer>
  );
}
