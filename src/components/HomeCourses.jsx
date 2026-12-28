import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SYLLABUS_TRACKS } from '../data/pyramidData';
import { usePhoneLayout } from '../lib/usePhoneLayout';
import { SectionCurve } from './SectionCurve';
import ScrollStack, { ScrollStackItem } from './reactbits/ScrollStack';

const featuredCourses = [
  ['product', 'DSA & Competitive Coding', 'Python', 'Choose the right data structure and solve timed coding problems with arrays, trees and graphs.'],
  ['product', 'System Design', 'PostgreSQL', 'Plan how a service handles traffic spikes with queues, caches and load balancing.'],
  ['product', 'Advanced Full-Stack', 'React', 'Build a React app, connect it to a Node API and test the sign-in flow before deployment.'],
  ['product', 'Cloud & DevOps', 'Docker', 'Package a service with Docker and automate building, testing and deploying it on AWS.'],
  ['elite', 'Generative AI', 'PyTorch', 'Build a tool that searches a collection of documents and uses them to answer questions.'],
].map(([id, name, technology, description]) => {
  const track = SYLLABUS_TRACKS.find(t => t.id === id);
  return { track, technology, ...track.modules.find(m => m.name === name), description };
});

function Course({ course, index, duplicate = false }) {
  const { name, technology, description, hours, track } = course;
  return (
    <article className="course-preview" data-course={index} aria-hidden={duplicate || undefined}>
      <div className="course-technology">
        <img src={'/images/courses/' + technology.toLowerCase() + '.svg'} width="52" height="52" alt="" />
        {technology}
      </div>
      <h3>
        <Link tabIndex={duplicate ? -1 : undefined}
          to={'/programs?module=' + encodeURIComponent(name) + '#' + track.id}>
          {name}
        </Link>
      </h3>
      <p>{description}</p>
      <div className="course-caption">
        <span>{track.label}</span>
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

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function CourseRail({ paused, onMove }) {
  const rail = useRef(null);
  useLayoutEffect(() => {
    const row = rail.current;
    const count = featuredCourses.length;
    let cycle = 0;
    let position = 0;
    let frame;
    let last = 0;
    let visible = false;
    let resumeAt = 0;

    // The middle set is keyboard-accessible. Matching cards on each side
    // keep native trackpad scrolling continuous across both ends.
    function measure() {
      const progress = cycle ? position / cycle : 1;
      cycle = row.children[count].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
      position = progress * cycle;
      row.scrollLeft = position;
    }
    function wrap(x) {
      if (x < cycle * .75) return x + cycle;
      if (x > cycle * 1.75) return x - cycle;
      return x;
    }
    function scroll() {
      if (Math.abs(row.scrollLeft - position) < 1) return;
      position = row.scrollLeft;
      resumeAt = performance.now() + 2000;
    }
    function settle() {
      if (row.matches(':focus-within')) return;
      const next = wrap(row.scrollLeft);
      // Preserve fractional movement between animation frames.
      if (next !== row.scrollLeft) {
        position = next;
        row.scrollLeft = position;
      }
    }
    function tick(now) {
      const elapsed = Math.min(50, now - last);
      last = now;
      if (now >= resumeAt) {
        position = wrap(position + elapsed * .022);
        row.scrollLeft = position;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!visible || paused.current || row.matches(':hover, :focus-within')) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function blur() {
      requestAnimationFrame(sync);
    }
    function focus(event) {
      const card = event.target.closest('article');
      if (card && event.target.matches(':focus-visible')) {
        position = card.offsetLeft - row.children[0].offsetLeft;
        row.scrollLeft = position;
      }
      sync();
    }
    onMove.current = (direction) => {
      if (!direction) return sync();
      const step = cycle / count;
      resumeAt = performance.now() + 2600;
      row.scrollTo({
        left: (Math.round(row.scrollLeft / step) + direction) * step,
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(row);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewport.observe(row);
    row.addEventListener('scroll', scroll);
    row.addEventListener('scrollend', settle);
    row.addEventListener('mouseenter', sync);
    row.addEventListener('mouseleave', sync);
    row.addEventListener('focusin', focus);
    row.addEventListener('focusout', blur);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visible = false;
      viewport.disconnect();
      row.removeEventListener('scroll', scroll);
      row.removeEventListener('scrollend', settle);
      row.removeEventListener('mouseenter', sync);
      row.removeEventListener('mouseleave', sync);
      row.removeEventListener('focusin', focus);
      row.removeEventListener('focusout', blur);
    };
  }, [paused, onMove]);

  return (
    <div className="courses-rail" ref={rail} role="region" aria-label="Browse courses">
      {[-1, 0, 1].map(set => featuredCourses.map((course, i) =>
        <Course key={set + course.name} course={course} index={i} duplicate={set !== 0} />
      ))}
    </div>
  );
}

export function HomeCourses() {
  const phone = usePhoneLayout();
  const move = useRef(null);
  const paused = useRef(reducedMotion.matches);
  const [isPaused, setPaused] = useState(paused.current);

  function setPlayback(stop) {
    paused.current = stop;
    setPaused(stop);
    move.current?.(0);
  }

  useEffect(() => {
    const change = () => setPlayback(reducedMotion.matches);
    reducedMotion.addEventListener('change', change);
    return () => reducedMotion.removeEventListener('change', change);
  }, []);

  return (
    <section id="courses" className="home-courses" aria-labelledby="courses-title">
      <SectionCurve fill="var(--limestone)" />
      <div className="pyr-shell">
        <div className="courses-heading">
          <h2 id="courses-title">Our <span>courses</span></h2>
          {!phone && <div>
            <button aria-label="Previous course" onClick={() => move.current(-1)}>&#8592;</button>
            <button className="course-playback" aria-label={isPaused ? 'Play course carousel' : 'Pause course carousel'}
              onClick={() => setPlayback(!isPaused)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <path d={isPaused ? 'M4 2L16 9 4 16Z' : 'M4 2h3v14H4zm7 0h3v14h-3z'} />
              </svg>
            </button>
            <button aria-label="Next course" onClick={() => move.current(1)}>&#8594;</button>
          </div>}
        </div>
        {phone ? (
          <ScrollStack useWindowScroll fitViewport smoothScroll={false}
            stackPosition="calc(var(--nav-height) + 16px)" itemDistance={34}
            itemStackDistance={12} itemScale={0.035} dimAmount={0.08} holdDistance={72}>
            {featuredCourses.map((course,i) => <ScrollStackItem key={course.name} itemClassName="course-layer">
              <Course course={course} index={i} />
            </ScrollStackItem>)}
          </ScrollStack>
        ) : (
          <CourseRail paused={paused} onMove={move} />
        )}
      </div>
    </section>
  );
}
