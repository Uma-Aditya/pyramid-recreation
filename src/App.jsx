import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SideScrollbar } from './components/SideScrollbar';
import { PaperIntro } from './components/PaperIntro';
import { RogoNavbar } from './components/RogoNavbar';
import { SectionCurve } from './components/SectionCurve';
import { Footer } from './components/Footer';
import { CONTACT_INFO } from './data/pyramidData';
import { PageMetadata } from './PageMetadata';
import { MaskedWindowTransition } from './components/MaskedWindowTransition';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const ProgramsPage = lazy(() =>
  import('./pages/ProgramsPage').then((m) => ({ default: m.ProgramsPage }))
);
const PlatformsPage = lazy(() =>
  import('./pages/PlatformsPage').then((m) => ({ default: m.PlatformsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const TestimonialsPage = lazy(() =>
  import('./pages/TestimonialsPage').then((m) => ({ default: m.TestimonialsPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);

export function getIntroFlags() {
  if (typeof window === 'undefined') {
    return { play: false, slow: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    play: window.location.pathname === '/' && !window.location.hash &&
      params.get('intro') !== '0' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    slow: params.get('slow') === '1',
  };
}

function ScrollToTopOnRoute() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'auto' });
      }
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function WhatsAppAction() {
  const { pathname } = useLocation();
  const [overForm, setOverForm] = useState(false);
  useEffect(() => {
    if (!/^\/contact\/?$/i.test(pathname)) return;
    const phone = matchMedia('(max-width: 767px)');
    function checkForm() {
      const bounds = document.querySelector('.contact-form')?.getBoundingClientRect();
      setOverForm(Boolean(phone.matches && bounds && bounds.top < innerHeight && bounds.bottom > innerHeight - 70));
    }
    checkForm();
    window.addEventListener('scroll', checkForm, { passive: true });
    window.addEventListener('resize', checkForm);
    const observer = new ResizeObserver(checkForm);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', checkForm);
      window.removeEventListener('resize', checkForm);
      setOverForm(false);
    };
  }, [pathname]);
  if (overForm) return null;
  const phone = CONTACT_INFO.phone.replace(/\D/g, '');
  const message = encodeURIComponent('Hello Pyramid Innovations, I would like to know more about your programmes.');
  return (
    <a
      className="whatsapp-action"
      href={`https://wa.me/${phone}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Pyramid Innovations on WhatsApp"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3.5a12.5 12.5 0 0 0-10.7 19L3.7 28.5l6.2-1.6A12.5 12.5 0 1 0 16 3.5Zm0 22.8a10.2 10.2 0 0 1-5.2-1.4l-.4-.2-3.7 1 .9-3.6-.3-.4A10.2 10.2 0 1 1 16 26.3Z" />
        <path d="M21.6 18.5c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-.9 1.2-.3.2-.6.1a8.3 8.3 0 0 1-2.5-1.5 9.2 9.2 0 0 1-1.7-2.1c-.2-.3 0-.5.2-.7l.5-.6c.1-.2.2-.4.3-.6 0-.2 0-.4-.1-.6l-1-2.4c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.1 1-1.1 2.6 1.2 3.1 1.4 3.3a12 12 0 0 0 4.6 4c2.8 1.1 2.8.7 3.3.7s1.9-.8 2.2-1.6.3-1.5.2-1.6c0-.2-.2-.3-.5-.4Z" />
      </svg>
    </a>
  );
}

const lazyPages = { HomePage, ProgramsPage, PlatformsPage, AboutPage, TestimonialsPage, ContactPage };

export function AppShell({ pages = lazyPages }) {
  const { HomePage, ProgramsPage, PlatformsPage, AboutPage, TestimonialsPage, ContactPage } = pages;
  const location = useLocation();
  const [{ play, slow }] = useState(getIntroFlags);
  const [introPhase, setIntroPhase] = useState(() =>
    play && location.pathname === '/' ? 'playing' : 'done'
  );
  const introActive = introPhase !== 'done';
  const isContact = /^\/contact\/?$/i.test(location.pathname);
  const reserveFooterArch = isContact || /^\/platforms\/?$/i.test(location.pathname);
  const curtainClass = [
    'page-content-curtain',
    isContact && 'page-content-curtain--contact',
    reserveFooterArch && 'page-content-curtain--footer-arch-in-flow',
  ].filter(Boolean).join(' ');
  const navLogoRef = useRef(null);
  const pageRef = useRef(null);

  const handleRevealStart = useCallback(() => {
    setIntroPhase((prev) => (prev === 'playing' ? 'revealing' : prev));
  }, []);

  const handleComplete = useCallback(() => {
    setIntroPhase('done');
  }, []);

  return (
    <>
      <PageMetadata pathname={location.pathname} />
      <ScrollToTopOnRoute />
      {!introActive && <MaskedWindowTransition pageRef={pageRef} />}
      {!introActive && <SideScrollbar />}

      <div ref={pageRef} className="page-shell">
        <div className={curtainClass}>
          <RogoNavbar navLogoRef={navLogoRef} introActive={introActive} />

          <main className="pyr-main">
            <Suspense fallback={<div className="pyr-route-fallback" aria-hidden="true" />}>
              <Routes>
                <Route path="/" element={<HomePage introPhase={introPhase} />} />
                <Route path="/programs" element={<ProgramsPage />} />
                <Route path="/platforms" element={<PlatformsPage />} />
                <Route path="/founder" element={<AboutPage />} />
                <Route path="/testimonials" element={<TestimonialsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<section style={{padding:'12rem 6vw'}}><h1>Page not found</h1><a href="/">Return to Pyramid Innovations</a></section>} />
              </Routes>
            </Suspense>
          </main>

          {/* N-shape arch cap at the footer seam (flattens to straight line on scroll) */}
          <div className="pyr-footer-arch-wrap" aria-hidden="true">
            <SectionCurve footer bellShape={location.pathname === '/'} fill="var(--pine-deep)" />
          </div>
        </div>

        <Footer introActive={introActive} />
      </div>

      {!introActive && <WhatsAppAction />}

      {introActive && (
        <PaperIntro
          navLogoRef={navLogoRef}
          pageRef={pageRef}
          slow={slow}
          onRevealStart={handleRevealStart}
          onComplete={handleComplete}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
