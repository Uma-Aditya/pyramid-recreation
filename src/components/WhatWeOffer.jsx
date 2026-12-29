import { Link } from 'react-router-dom';
import '../styles/what-we-offer.css';

const offers = [
  {
    title: 'From coding practice to a working app',
    image: 'coding-practice.jpeg',
    alt: 'Four students working together around a laptop',
    width: 736,
    height: 736,
    description: 'Our campus programme pairs coding drills with project work. In one full-stack exercise, they connect a React app to a Node API, test the sign-in flow and demonstrate how the app handles an incorrect password.',
    facts: [['240', 'total training hours'], ['60%', 'hands-on practice']],
    link: '/programs#ruler',
    action: 'See the training plan',
  },
  {
    title: 'Interview coaching with faculty',
    image: 'interview-practice.jpeg',
    alt: 'A student and interviewer practising a face-to-face interview',
    width: 626,
    height: 391,
    description: '\u201cWhat if a thousand students signed in at once?\u201d In mock interviews, faculty use questions like this to help students explain their design choices. After each round, students know which parts of their answer to practise.',
    facts: [['200+', 'subject experts'], ['30', 'hours of interview prep']],
    link: '/contact',
    action: 'Talk to our team',
  },
];

export function WhatWeOffer() {
  return (
    <section className="home-offer" aria-labelledby="offer-title" id="what-we-offer">
      <div className="pyr-shell">
        <h2 id="offer-title" data-anim="lead">What we <span>offer</span></h2>
        {offers.map(({ title, image, alt, width, height, description, facts, link, action }) => (
          <article key={title}>
            <div className="offer-visual" data-anim="lead">
              <img loading="lazy" decoding="async" src={'/images/' + image} alt={alt}
                width={width} height={height} />
            </div>
            <div className="offer-copy" data-anim="group">
              <h3 data-anim="item">{title}</h3>
              <p data-anim="item">{description}</p>
              <dl data-anim="item">
                {facts.map(([value, label]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <Link className="offer-link" to={link} data-anim="item">
                {action}
                <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 16 16 4M5 4h11v11" />
                </svg>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
