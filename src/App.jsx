import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SideScrollbar } from './components/SideScrollbar';
import { Preloader } from './components/Preloader';
import { RogoNavbar } from './components/RogoNavbar';
import { Footer } from './components/Footer';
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

function getIntroFlags() {
  if (typeof window === 'undefined') {
    return { play: false, slow: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    play: true,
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

function AppShell() {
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
      <ScrollToTopOnRoute />
      {!introActive && <SideScrollbar />}
      <MaskedWindowTransition pageRef={pageRef} />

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
                <Route path="*" element={<HomePage introPhase={introPhase} />} />
              </Routes>
            </Suspense>
          </main>

          {/* N-shape arch cap at the footer seam (flattens to straight line on scroll) */}
          <div className="pyr-footer-arch-wrap" aria-hidden="true">
            <svg
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              className="pyr-footer-arch-svg"
            >
              <path
                d="M 0,120 Q 720,-120 1440,120 Z"
                fill="var(--pine-deep)"
              />
            </svg>
          </div>
        </div>

        <Footer introActive={introActive} />
      </div>

      {introActive && (
        <Preloader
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
