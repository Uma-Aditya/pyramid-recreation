import React from 'react';
import { CONTACT_INFO } from './data/pyramidData';

export const origin = new URL(import.meta.env.VITE_SITE_URL || 'https://pyramid-recreation.vercel.app').origin;
export const pages = {
  '/': ['Campus Placement Training for Colleges',
    'Campus placement training for engineering colleges with 240 hours of coding labs, projects and mock interviews.'],
  '/programs': ['240-Hour Placement Training Curriculum',
    'Compare placement training for product, IT services and AI roles by module hours, coding exercises and interview practice.'],
  '/platforms': ['EdTech Platforms for Colleges',
    'Explore five college platforms for administration, online learning, skills assessment, spoken English and placements.'],
  '/testimonials': ['College Testimonials and Placement Outcomes',
    'See how partner colleges prepare students for campus hiring through project work, coding practice and mock interviews.'],
  '/founder': ['Ram S Jeevan, Founder',
    'Meet Ram S Jeevan, founder of Pyramid Innovations, and learn how his work with colleges shaped campus placement training.'],
  '/contact': ['Request a Campus Placement Audit',
    'Request a placement audit for your college and discuss training plans with Pyramid Innovations in Hyderabad or Pune.'],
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
  const founder = { '@type': 'Person', '@id': origin + '/founder#person',
    name: 'Ram S Jeevan', jobTitle: 'Founder', image: origin + '/images/founder.jpeg', url: origin + '/founder' };
  const telephone = CONTACT_INFO.phone.replace(/\s/g, '');
  const graph = [
    { ...org, '@type': 'EducationalOrganization', name: brand, url: origin + '/',
      logo: origin + '/pyramid-wordmark.svg', description: pages['/'][1],
      sameAs: Object.values(CONTACT_INFO.profiles),
      contactPoint: { '@type': 'ContactPoint', contactType: 'Training enquiries',
        telephone, email: CONTACT_INFO.email, url: origin + '/contact' },
      telephone, email: CONTACT_INFO.email, founder: { '@id': founder['@id'] } },
    founder,
    { ...site, '@type': 'WebSite', name: brand, url: origin + '/', publisher: org },
    { '@type': path === '/contact' ? 'ContactPage' : path === '/founder' ? 'AboutPage' : 'WebPage',
      '@id': url + '#page', url, name, description, isPartOf: site, inLanguage: 'en',
      about: path === '/founder' ? { '@id': founder['@id'] } : org,
      ...(path === '/' && { mainEntity: org }) },
  ];
  if (path !== '/') {
    const breadcrumb = { '@id': url + '#breadcrumb' };
    graph[3].breadcrumb = breadcrumb;
    graph.push({ ...breadcrumb, '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
      { '@type': 'ListItem', position: 2, name, item: url },
    ] });
  }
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
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
    }} />
  </>;
}
