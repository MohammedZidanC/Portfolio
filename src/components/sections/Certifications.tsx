'use client';
import { useState } from 'react';
import SectionTitle from '../shared/SectionTitle';
import CertCard from '../shared/CertCard';
import { certifications } from '@/lib/data';

export default function Certifications() {
  const [filter, setFilter] = useState('All');
  return (
    <section id="certifications" className="chapter" aria-label="Certifications and achievements">
      <div className="section-wrapper">
        <div className="chapter-toolbar">
          <SectionTitle number="05" label="Credentials">Certifications &amp; achievements</SectionTitle>
          <div className="chapter-filters" role="group" aria-label="Filter credentials">
            {['All','Technical','Professional','Other'].map(label => (
              <button key={label} onClick={() => setFilter(label)} aria-pressed={label === filter}>{label}</button>
            ))}
          </div>
        </div>
        <div className="records">
          {certifications.map((cert, index) => {
            const group = cert.type === 'technical' ? 'Technical' : cert.type === 'soft' ? 'Professional' : 'Other';
            return <CertCard key={cert.title} cert={cert} index={index} hidden={filter !== 'All' && filter !== group}/>;
          })}
        </div>
      </div>
    </section>
  );
}
