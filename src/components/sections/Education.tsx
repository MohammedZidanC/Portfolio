import Image from 'next/image';
import SectionTitle from '../shared/SectionTitle';
import { education } from '@/lib/data';

export default function Education() {
  return (
    <section id="education" className="chapter" aria-label="Education history">
      <div className="section-wrapper">
        <SectionTitle number="03" label="Academic journey">Education</SectionTitle>
        <ol className="academic-path">
          {education.map(entry => (
            <li key={entry.dates} data-scroll-reveal>
              <a href={entry.url} target="_blank" rel="noopener noreferrer">
                <span className="academic-year">{entry.dates}</span>
                <Image src={entry.logo} width={60} height={60} alt="" />
                <div>
                  <h3>{entry.institution}</h3>
                  <p>{entry.degree} <span>·</span> {entry.location}</p>
                </div>
                <div className="academic-info">
                  <strong>{entry.field}</strong>
                  <p>{entry.note}</p>
                </div>
                <span className="outbound" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
