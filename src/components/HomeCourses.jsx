import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { SYLLABUS_TRACKS } from '../data/pyramidData';
import { usePhoneLayout } from '../lib/usePhoneLayout';
import { RowControls } from './RowControls';
import ScrollStack, { ScrollStackItem } from './reactbits/ScrollStack';

const featuredCourses = [
  ['product', 'DSA & Competitive Coding', 'Python', 'coding round candidates', 'Find duplicate student registrations under a time limit and explain the cost of your solution.'],
  ['product', 'System Design', 'Architecture', 'backend developers', 'Design a results portal that handles a rush of logins using caching, queues and load balancing.'],
  ['product', 'Advanced Full-Stack', 'React', 'web developers', 'Build a campus sign-in page, connect a Node API and test how it handles invalid passwords.'],
  ['product', 'Cloud & DevOps', 'Docker', 'cloud engineers', 'Package a student portal in Docker and automate testing and deployment on AWS.'],
  ['elite', 'Generative AI', 'PyTorch', 'advanced AI students', 'Build a tool that answers questions about campus hiring using placement notices as sources.'],
].map(([id, name, technology, audience, description]) => {
  const track = SYLLABUS_TRACKS.find(t => t.id === id);
  return { track, technology, audience, ...track.modules.find(m => m.name === name), description };
});

function Course({ course }) {
  const { name, technology, description, hours, track } = course;
  return (
    <article className="course-preview" data-tech={technology}>
      <div className="course-technology">
        {technology === 'Architecture' ? (
          <svg width="52" height="52" viewBox="0 0 52 52" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M26 15v8M8 35V23h36v12M26 23v12" />
            <rect x="17" y="3" width="18" height="12" rx="3" />
            {[2,20,38].map(x => <rect key={x} x={x} y="35" width="12" height="13" rx="2" />)}
          </svg>
        ) : <img src={'/images/courses/' + technology.toLowerCase() + '.svg'} width="52" height="52" alt="" />}
        <span>{technology}</span>
      </div>
      <h3>
        <Link className="course-details" to={'/programs?module=' + encodeURIComponent(name) + '#' + track.id}>
          {name}
        </Link>
      </h3>
      <p>{description}</p>
      <div className="course-caption">
        <span>For {course.audience}</span>
        <span className="course-duration">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <circle cx="10" cy="10" r="8" />
            <path d="M10 5v5l3 2" />
          </svg>
          {hours} hours
        </span>
      </div>
    </article>
  );
}

export function HomeCourses() {
  const phone = usePhoneLayout();
  const rail = useRef(null);
  return (
    <section id="courses" className="home-courses" aria-labelledby="courses-title">
      <div className="pyr-shell">
        <div className="courses-heading">
          <h2 id="courses-title">Courses we offer</h2>
          {!phone && <RowControls row={rail} label="course" autoScroll />}
        </div>
        {phone ? (
          <ScrollStack useWindowScroll fitViewport smoothScroll={false}
            stackPosition="calc(var(--nav-height) + 16px)" itemDistance={34}
            itemStackDistance={12} itemScale={0.035} dimAmount={0.08} holdDistance={72}>
            {featuredCourses.map(course => <ScrollStackItem key={course.name} itemClassName="course-layer">
              <Course course={course} />
            </ScrollStackItem>)}
          </ScrollStack>
        ) : (
          <div className="courses-rail" ref={rail} role="region" aria-label="Courses">
            {featuredCourses.map(course => <Course key={course.name} course={course} />)}
          </div>
        )}
      </div>
    </section>
  );
}
