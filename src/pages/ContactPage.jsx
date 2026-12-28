import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_INFO } from '../data/pyramidData';
import { initSectionAnimations } from '../lib/motion';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function ContactPage() {
  const rootRef = useRef(null);
  useDocumentMeta(
    'Book an Institutional Audit | Pyramid Innovations',
    'Schedule an institutional performance audit for admissions, 240-hour training, or EdTech deployment in Hyderabad, Pune, or pan-India.'
  );

  const [form, setForm] = useState({
    institution: '',
    city: '',
    goals: '',
    name: '',
    email: '',
    phone: '',
    website: '', // honeypot
  });
  const [error, setError] = useState('');
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    return initSectionAnimations(rootRef.current);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.website) return; // honeypot triggered

    if (!form.institution.trim() || !form.name.trim() || !form.email.trim() || !form.goals.trim()) {
      setError('Please complete your institution, goals, name, and email.');
      setPrepared(false);
      return;
    }

    if (!e.currentTarget.checkValidity()) {
      setPrepared(false);
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setPrepared(true);
  };

  useEffect(() => {
    if (prepared || error) {
      rootRef.current?.querySelector('[role="status"], [role="alert"]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [prepared, error]);

  const draft = [
    `Institution: ${form.institution}`, `City / State: ${form.city}`,
    `Goals: ${form.goals}`, `Name and role: ${form.name}`,
    `Email: ${form.email}`, `Phone: ${form.phone}`
  ].join('\n');

  return (
    <section ref={rootRef} className="pyr-light contact-sec">
      <div className="pyr-shell pyr-grid" style={{ alignItems: 'center' }}>
        <div className="contact-left" data-anim="lead">
          <h1>Book an institutional audit.</h1>
          <p style={{ marginTop: '1rem', color: 'var(--ink-muted)' }}>
            A focused review of your admissions funnel, placement readiness, and campus technology
            stack.
          </p>

          <ul className="contact-steps" role="list">
            <li><span className="step-number">01</span> Review current branch-wise placement and assessment readiness</li>
            <li><span className="step-number">02</span> Map 240-hour training or EdTech gaps across departments</li>
            <li><span className="step-number">03</span> Leave with an actionable rollout plan for your upcoming cohort</li>
          </ul>

          <div className="contact-direct">
            <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
            <a href="tel:+917095825290">{CONTACT_INFO.phone}</a>
            <span>{CONTACT_INFO.locations}</span>
          </div>
        </div>

        <div className="contact-right" data-anim="lead">
          <form className="contact-form" onSubmit={handleSubmit} onChange={() => setPrepared(false)} noValidate>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="contact-honeypot"
              aria-hidden="true"
            />

            <fieldset className="contact-fieldset">
              <legend>1. Your institution</legend>
              <div className="contact-row-2">
                <div className="contact-field">
                  <label htmlFor="inst-name">College or University *</label>
                  <input
                    id="inst-name" autoComplete="organization"
                    type="text"
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                    placeholder="Institution name"
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="inst-city">City / State</label>
                  <input
                    id="inst-city" autoComplete="address-level2"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Hyderabad, Pune, etc."
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="contact-fieldset">
              <legend>2. Your goals</legend>
              <div className="contact-field">
                <label htmlFor="inst-goals">What would you like to improve? *</label>
                <textarea
                  id="inst-goals"
                  rows={3}
                  value={form.goals}
                  onChange={(e) => setForm({ ...form, goals: e.target.value })}
                  placeholder="Admissions growth, 240-hour campus training, or EdTech deployment"
                />
              </div>
            </fieldset>

            <fieldset className="contact-fieldset">
              <legend>3. Your details</legend>
              <div className="contact-field">
                <label htmlFor="contact-name">Your name &amp; role *</label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Principal / Director / TPO"
                />
              </div>
              <div className="contact-row-2">
                <div className="contact-field">
                  <label htmlFor="contact-email">Institutional email *</label>
                  <input
                    id="contact-email" autoComplete="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@institution.edu"
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-phone">Phone number</label>
                  <input
                    id="contact-phone" autoComplete="tel"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91"
                  />
                </div>
              </div>
            </fieldset>

            {error && (
              <p className="contact-error" role="alert">
                {error}
              </p>
            )}

            {prepared && (
              <div role="status" style={{ padding: '1rem', background: 'var(--limestone)', borderLeft: '3px solid var(--pine)' }}>
                <strong>Your request is ready to send.</strong> Open the draft in your email app and send it to {CONTACT_INFO.email}.
                <a className="contact-draft" href={`mailto:${CONTACT_INFO.email}?subject=Institutional%20Audit%20—%20${encodeURIComponent(form.institution)}&body=${encodeURIComponent(draft)}`}>
                  Open email draft →
                </a>
              </div>
            )}

            {!prepared && (
              <button type="submit" className="pyr-btn pyr-btn-primary audit-link">
                Prepare audit email
              </button>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
