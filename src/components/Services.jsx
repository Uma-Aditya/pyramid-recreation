import { useState } from 'react';
import ScrollStack, { ScrollStackItem } from './reactbits/ScrollStack';
import { OfferingArt } from './OfferingArt';
import { OFFERINGS } from '../data/pyramidData';
import '../styles/services.css';

export function Services() {
  const [active, setActive] = useState(0);
  return (
    <section className="home-services" data-service={OFFERINGS[active].num} aria-labelledby="services-title">
      <div className="pyr-shell services-layout">
        <div className="services-guide">
          <h2 id="services-title">Our <span>services</span></h2>
          <div className="service-photos" aria-hidden="true">
            {OFFERINGS.map(({ num }, index) => (
              <div key={num} className={active === index ? 'is-current' : ''} />
            ))}
          </div>
          <div className="service-progress" aria-hidden="true">
            {OFFERINGS.map(({ num }, index) => (
              <span key={num} className={active === index ? 'is-current' : ''} />
            ))}
          </div>
        </div>
        <ScrollStack
          useWindowScroll fitViewport smoothScroll={false} stackPosition="var(--service-pin)"
          itemDistance={42} itemStackDistance={14} itemScale={0.035}
          dimAmount={0.09} holdDistance={100} onActiveChange={setActive}
        >
          {OFFERINGS.map(({ num, name, studentsGet, collegeGets }) => (
            <ScrollStackItem key={num} itemClassName="service-card">
              <div className="service-heading" data-service={num}>
                <div>
                  <span>{num} <small>/ {String(OFFERINGS.length).padStart(2, '0')}</small></span>
                  <h3>{name}</h3>
                </div>
                <OfferingArt number={num} />
              </div>
              <dl>
                <div><dt>For students</dt><dd>{studentsGet}</dd></div>
                <div><dt>For colleges</dt><dd>{collegeGets}</dd></div>
              </dl>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </div>
    </section>
  );
}
