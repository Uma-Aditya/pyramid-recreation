import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PLATFORMS } from '../data/pyramidData';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function PlatformsPage() {
  useDocumentMeta(
    'EdTech Platforms | Pyramid Innovations',
    'Five connected platforms by GrayMatter Technologies: CampusEZee, Edvanta, CompetenZee, FluenZee, and PlaceeaZee.'
  );
  const { hash } = useLocation();
  const navigate = useNavigate();
  const index = Math.max(0, PLATFORMS.findIndex(item => '#' + item.id === hash));
  const product = PLATFORMS[index];
  const select = i => {
    const next = PLATFORMS[(i + PLATFORMS.length) % PLATFORMS.length];
    if (next !== product) navigate('#' + next.id, { replace: true });
  };
  const destination = product.href
    ? { href: product.href, target: '_blank', rel: 'noopener noreferrer' }
    : { href: '/contact' };

  return (
    <div className="campus-suite">
      <div className="pyr-shell">
        <header>
          <h1>Campus platforms<span>.</span></h1>
          <p>Explore the tools colleges use to manage admissions, teach courses and prepare students for interviews.</p>
        </header>
        <section className="suite-browser" id="platform-explorer" aria-label="Explore campus platforms">
          <div className="suite-index">
            {PLATFORMS.map((item, i) => (
              <button type="button" key={item.id} aria-pressed={i === index}
                aria-controls="suite-details" onClick={() => select(i)}>
                <span>0{i + 1}</span>
                <span><strong>{item.name}</strong>{item.category}</span>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </div>
          <div className="suite-picker">
            <button type="button" aria-label="Previous platform" onClick={() => select(index - 1)}>←</button>
            <select aria-label="Choose a platform" value={index} onChange={e => select(Number(e.target.value))}>
              {PLATFORMS.map((item, i) => <option key={item.id} value={i}>0{i + 1} · {item.name}</option>)}
            </select>
            <button type="button" aria-label="Next platform" onClick={() => select(index + 1)}>→</button>
          </div>
          <figure className="suite-preview" style={{ '--position': index, '--count': PLATFORMS.length }}>
            <a {...destination} aria-label={product.href ? 'Visit ' + product.name : 'Request access to ' + product.name}>
              <img key={product.id} src={product.preview || product.image}
                alt={product.preview ? product.name + ' website preview' : ''} />
            </a>
            <figcaption aria-live="polite">{product.summary}</figcaption>
          </figure>
        </section>
        <section id="suite-details" aria-labelledby="suite-title">
          <div>
            <span className="suite-category">{product.category}</span>
            <h2 id="suite-title">{product.name}</h2>
            <p>For {product.forWho.charAt(0).toLowerCase() + product.forWho.slice(1)}</p>
            <div className="suite-actions">
              {product.href && <a className="pyr-btn pyr-btn-apex" {...destination}>Visit {product.name} ↗</a>}
              <Link className={product.href ? 'pyr-text-action' : 'pyr-btn pyr-btn-apex'} to="/contact">
                {product.href ? 'Book an audit' : 'Request access'}
              </Link>
            </div>
          </div>
          <div key={product.id} className="suite-features">
            <p>{product.problem}</p>
            <ul>{product.capabilities.map(cap => <li key={cap}>{cap}</li>)}</ul>
          </div>
        </section>
      </div>
    </div>
  );
}
