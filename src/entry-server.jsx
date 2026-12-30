import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';
import { HomePage } from './pages/HomePage';
import { ProgramsPage } from './pages/ProgramsPage';
import { PlatformsPage } from './pages/PlatformsPage';
import { AboutPage } from './pages/AboutPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import { ContactPage } from './pages/ContactPage';
export { pages, origin } from './PageMetadata';

const staticPages = { HomePage, ProgramsPage, PlatformsPage, AboutPage, TestimonialsPage, ContactPage };

export function render(path) {
  return renderToString(<StaticRouter location={path}><AppShell pages={staticPages} /></StaticRouter>);
}
