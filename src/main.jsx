import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { getIntroFlags } from './App';
import './styles/navbar.css';
import './styles/outcomes.css';
import './styles.css';
import './styles/platforms-and-partners.css';
import './styles/phone.css';
import './styles/home-courses.css';
import './styles/mobile.css';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The static HTML has no intro overlay or hash-selected curriculum.
if (root.hasChildNodes() && !location.hash && !getIntroFlags().play) {
  ReactDOM.hydrateRoot(root, app);
} else {
  document.head.querySelectorAll('title,meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name="twitter:card"],link[rel="canonical"]').forEach(node => node.remove());
  ReactDOM.createRoot(root).render(app);
}
