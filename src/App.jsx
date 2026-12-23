import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Preloader } from './components/Preloader';
import { RogoNavbar } from './components/RogoNavbar';
import { Footer } from './components/Footer';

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
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const [{ play, slow }] = useState(getIntroFlags);
  const [introActive, setIntroActive] = useState(() => play && location.pathname === '/');
  const navLogoRef = useRef(null);
  const pageRef = useRef(null);

  const handleComplete = useCallback(() => {
    setIntroActive(false);
  }, []);

  return (
    <>
      <ScrollToTopOnRoute />

      <div ref={pageRef} className="page-shell">
        <RogoNavbar navLogoRef={navLogoRef} introActive={introActive} />

        <main className="pyr-main">
          <Suspense fallback={<div className="pyr-route-fallback" aria-hidden="true" />}>
            <Routes>
              <Route path="/" element={<HomePage introActive={introActive} />} />
              <Route path="/programs" element={<ProgramsPage />} />
              <Route path="/platforms" element={<PlatformsPage />} />
              <Route path="/founder" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<HomePage introActive={introActive} />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />
      </div>

      {introActive && (
        <Preloader
          navLogoRef={navLogoRef}
          pageRef={pageRef}
          slow={slow}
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
