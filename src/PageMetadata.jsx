import React from 'react';
import { CONTACT_INFO } from './data/pyramidData';

export const origin = new URL(import.meta.env.VITE_SITE_URL || 'https://' + CONTACT_INFO.domain).origin;
export const pages = {
  '/': ['Campus Placement Training for Colleges',
    'Prepare engineering students for campus hiring with 240 hours of coding labs, projects and mock interviews. Request a department-level placement audit.'],
  '/programs': ['240-Hour Placement Training Curriculum',
    'Compare product, IT services and advanced AI tracks. Explore module hours, coding exercises and interview preparation for campus recruitment.'],
  '/platforms': ['EdTech Platforms for Colleges',
    'Explore five connected platforms for campus administration, online learning, skills assessment, spoken English practice and placement management.'],
  '/testimonials': ['College Testimonials and Placement Outcomes',
    'Read partner colleges’ accounts of campus training, explore student projects and see how placement teams prepare students for recruitment.'],
  '/founder': ['Ram S Jeevan, Founder',
    'Meet Ram S Jeevan, founder of Pyramid Innovations, and learn how his work with colleges shaped the approach to training and campus placements.'],
  '/contact': ['Request a Campus Placement Audit',
    'Contact Pyramid Innovations in Hyderabad or Pune to discuss your college’s placement results and plan training for your next student cohort.'],
};

export function PageMetadata({ pathname }) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const brand = 'Pyramid Innovations';
  if (!pages[path]) return <><title>Page not found | Pyramid Innovations</title><meta name="robots" content="noindex" /></>;
  const [name, description] = pages[path];
  const title = name + ' | ' + brand;
  const url = origin + path;
  const image = origin + (path === '/founder' ? '/images/founder.jpeg' : '/images/campus-collab.jpg');
  const org = { '@id': origin + '/#organization' };
  const site = { '@id': origin + '/#website' };
  const founder = { '@id': origin + '/founder#person' };
  const graph = [
    { ...org, '@type': 'EducationalOrganization', name: brand, url: origin + '/',
      telephone: CONTACT_INFO.phone, email: CONTACT_INFO.email, founder },
    { ...founder, '@type': 'Person', name: 'Ram S Jeevan', url: origin + '/founder' },
    { ...site, '@type': 'WebSite', name: brand, url: origin + '/', publisher: org },
    { '@type': path === '/contact' ? 'ContactPage' : path === '/founder' ? 'AboutPage' : 'WebPage',
      '@id': url + '#page', url, name, description, isPartOf: site, inLanguage: 'en',
      about: path === '/founder' ? founder : org },
  ];
  return <>
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={url} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={brand} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={image} />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
    }} />
  </>;
}
