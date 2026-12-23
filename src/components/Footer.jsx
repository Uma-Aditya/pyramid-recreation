import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
      { label: 'Programs & 240h Method', to: '/programs' },
      { label: 'EdTech Platforms', to: '/platforms' },
    ],
  },
  {
    id: 'company',
    title: 'Company',
    links: [
      { label: 'Founder · Ram S Jeevan', to: '/founder' },
      { label: 'Book Institutional Audit', to: '/contact' },
    ],
  },
];

export function Footer() {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const [openGroup, setOpenGroup] = useState(null);

  useEffect(() => {
    if (prefersReducedMotion() || !footerRef.current || !wordmarkRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(wordmarkRef.current, {
        y: 44,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: wordmarkRef.current,
          start: 'top 95%',
          once: true,
        },
      });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const toggleGroup = (id) => {
    setOpenGroup((prev) => (prev === id ? null : id));
  };

  return (
    <footer ref={footerRef} className="pyr-footer">
      <div className="pyr-shell">
        <div className="pyr-footer-grid">
          <div className="pyr-footer-summary">
            <p className="pyr-footer-tagline">
              Better Institutions. Better Learning. Better Careers.
            </p>
            <p className="pyr-footer-desc">
              Education technology, institutional intelligence, industry-aligned training, and
              placement transformation for colleges and universities.
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => {
            const isOpen = openGroup === group.id;
            return (
              <div key={group.id} className={`pyr-footer-col ${isOpen ? 'is-open' : ''}`}>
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
                <h4 className="pyr-footer-col-title">{group.title}</h4>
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
            <h4 className="pyr-footer-col-title">Reach Us</h4>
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

        <div className="pyr-footer-meta">
          <span>© 2026 Pyramid Innovations</span>
          <span>{CONTACT_INFO.domain}</span>
        </div>

        <div ref={wordmarkRef} className="pyr-footer-wordmark" aria-hidden="true">
          PYRAMID
        </div>
      </div>
    </footer>
  );
}
