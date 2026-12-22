'use client';
import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import EvidenceDialog, { type EvidenceTab } from './EvidenceDialog';

interface Project {
  title: string;
  year: string;
  description: string;
  tech: string[];
  image: string;
  source?: string | null;
  live?: string | null;
  featured: boolean;
  evidence?: { report: string; waveform: string; schematic: string };
}

interface Props {
  project: Project;
  index: number;
  hidden: boolean;
}

export default function ProjectCard({ project, index, hidden }: Props) {
  const [labOpen, setLabOpen] = useState(false);
  const [labTab, setLabTab] = useState<EvidenceTab>('waveform');

  const openLab = (tab: EvidenceTab) => {
    setLabTab(tab);
    setLabOpen(true);
  };

  return (
    <>
      <article hidden={hidden} className="project-card" data-scroll-reveal
        style={{ '--reveal-delay': `${(index % 2) * 65}ms` } as CSSProperties}>
        <div className={project.evidence ? 'work-image diagram' : 'work-image'}>
          <Image src={project.image} alt={project.title + (project.evidence ? ' architecture diagram' : ' screenshot')}
            width={900} height={460} sizes="(max-width: 740px) 90vw, (max-width: 1024px) 45vw, 580px" />
          {project.evidence && (
            <button
              type="button"
              className="lab-overlay-btn"
              onClick={() => openLab('waveform')}
              aria-label={`Inspect ${project.title} hardware lab evidence`}
            >
              Inspect lab ↗
            </button>
          )}
        </div>
        <div className="work-body">
          <div className="work-title"><h3>{project.title}</h3><span>{project.year}</span></div>
          <p>{project.description}</p>
          <div className="topics">{project.tech.map(tag => <span key={tag}>{tag}</span>)}</div>
          <div className="work-links">
            {project.source && <a href={project.source} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
            {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
            {project.evidence && (['report', 'waveform', 'schematic'] as const).map(label => (
              <button
                key={label}
                type="button"
                className="work-link-btn"
                onClick={() => openLab(label)}
              >
                {label === 'schematic' ? 'RTL schematic' : label === 'report' ? 'Report' : 'Waveform'} ↗
              </button>
            ))}
          </div>
        </div>
      </article>

      {project.evidence && (
        <EvidenceDialog
          project={{ ...project, evidence: project.evidence }}
          open={labOpen}
          initialTab={labTab}
          onClose={() => setLabOpen(false)}
        />
      )}
    </>
  );
}
