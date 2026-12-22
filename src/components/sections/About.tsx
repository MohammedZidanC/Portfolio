'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import SectionTitle from '../shared/SectionTitle';
import { personal, projects, certifications, skills } from '@/lib/data';

const stats = [
  { value: 2024, label: 'B.Tech start year' },
  { value: projects.length, label: 'Portfolio projects' },
  { value: certifications.length, label: 'Credentials' },
  { value: Object.keys(skills).length, label: 'Skill areas' },
];

export default function About() {
  const bar = useRef<HTMLDListElement>(null);
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (!bar.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        const p = Math.min(1, Math.max(0,(now-start)/900));
        setProgress(1 - (1-p)**3);
        if (p<1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    setProgress(0);
    observer.observe(bar.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return (
    <section id="about" className="chapter">
      <div className="section-wrapper">
        <div className="profile-layout">
          <div>
            <SectionTitle number="01" label="Profile">About me</SectionTitle>
            <p className="profile-bio">{personal.bio}</p>
            <blockquote>{personal.goal}</blockquote>
            <p className="profile-meta">{personal.location} <span>·</span> {personal.languages.join(' / ')}</p>
          </div>
          <figure className="portrait">
            <Image src={personal.photo} width={480} height={480} alt={personal.full_name} sizes="(max-width: 740px) 80vw, 380px"/>
            <figcaption>B.Tech at SRM IST, Chennai <span>2024 – 2028</span></figcaption>
          </figure>
        </div>
        <dl ref={bar} className="stats">
          {stats.map(({label,value}) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd aria-label={String(value)}>{value === 2024 ? value : Math.round(value*progress)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
