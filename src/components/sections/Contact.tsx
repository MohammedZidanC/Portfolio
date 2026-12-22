'use client';

import { useState } from 'react';
import SectionTitle from '../shared/SectionTitle';
import { personal } from '@/lib/data';

const channels = [
  ['GitHub',personal.github],
  ['LinkedIn',personal.linkedin],
  ['WhatsApp','https://wa.me/918590919142?text=Hi'],
  ['Instagram','https://instagram.com/notmohammedzidan/'],
  ['Facebook','https://www.facebook.com/profile.php?id=100052712982543'],
];

export default function Contact() {
  const [status,setStatus] = useState('');
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setStatus('Copied');
    } catch {
      setStatus('Select the address to copy it manually.');
    }
    setTimeout(() => setStatus(''), 3000);
  };
  return (
    <section className="chapter" id="contact" aria-label="Contact">
      <div className="section-wrapper">
        <SectionTitle number="07" label="Contact">Get in touch</SectionTitle>
        <p className="invitation">Have a question about one of my projects or an opportunity in VLSI? I’d love to hear from you.</p>
        <div className="email-line">
          <a href={'mailto:' + personal.email}>{personal.email}</a>
          <button onClick={copyEmail} aria-label="Copy email address" title="Copy email address">
            <svg width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>
            </svg>
          </button>
          <span role="status">{status}</span>
        </div>
        <div className="social-links">
          {channels.map(([name,url]) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name} <span aria-hidden="true">↗</span></a>
          ))}
        </div>
      </div>
    </section>
  );
}
