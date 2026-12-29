import { Link } from 'react-router-dom';
import '../styles/what-we-offer.css';

const offers = [
  {
    title: 'From coding practice to a working app',
    image: 'coding-practice.jpeg',
    alt: 'Four students working together around a laptop',
    width: 736,
    height: 736,
    description: 'Students build a sign-in page in React and connect it to a Node API. They test it with real scenarios, then demonstrate what happens when someone enters the wrong password.',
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
    description: '“What if a thousand students signed in at once?” In mock interviews, students explain their design choices to faculty, get feedback and practise a clearer answer.',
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
        {offers.map(({ title, image, alt, width, height, description, facts, link, action }, index) => (
          <article key={title}>
            <div className="offer-visual">
              <svg className="offer-sketch" viewBox="0 0 500 340" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M38 217C-15 147 57 79 136 95S211 18 330 43 479 125 461 203" strokeDasharray="4 9" opacity=".45"/>
                {index === 0 ? <g transform="translate(78 53) rotate(-12)">
                  <path d="m14 0-14 12 14 11m26-23 14 12-14 11M31-4l-9 32" />
                </g> : <path d="M77 38h51q9 0 9 9v24q0 9-9 9H99L84 92V80h-7q-9 0-9-9V47q0-9 9-9ZM86 54h32m-32 12h19"/>}
                <path d="M403 34q0 16 15 17-15 1-15 17-1-16-15-17 14-1 15-17Zm22 32v14m-7-7h14"/>
              </svg>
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
