import { useState } from 'react';
import ScrollStack, { ScrollStackItem } from './reactbits/ScrollStack';
import { SectionCurve } from './SectionCurve';
import { OfferingArt } from './OfferingArt';
import { OFFERINGS } from '../data/pyramidData';
import { ServicePyramid } from './ServicePyramid';
import '../styles/services.css';

export function Services() {
  const [active, setActive] = useState(0);
  return (
    <section className="home-services" aria-labelledby="services-title">
      <SectionCurve fill="var(--sand)" />
      <div className="pyr-shell services-layout">
        <div className="services-guide">
          <h2 id="services-title">Our services</h2>
          <ServicePyramid active={active} />
        </div>
        <ScrollStack
          useWindowScroll fitViewport smoothScroll={false} stackPosition="var(--service-pin)"
          itemDistance={42} itemStackDistance={14} itemScale={0.035}
          dimAmount={0.09} holdDistance={100} onActiveChange={setActive}
        >
          {OFFERINGS.map(({ num, name, studentsGet, collegeGets }) => (
            <ScrollStackItem key={num} itemClassName="service-card">
              <div className="service-heading">
                <span>{num} <small>/ {String(OFFERINGS.length).padStart(2, '0')}</small></span>
                <OfferingArt number={num} />
              </div>
              <h3>{name}</h3>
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
