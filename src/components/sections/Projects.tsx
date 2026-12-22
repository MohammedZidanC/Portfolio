'use client';
import { useState } from 'react';
import SectionTitle from '../shared/SectionTitle';
import ProjectCard from '../shared/ProjectCard';
import SiliconFloorplan, { type FloorplanFilter } from '../ui/SiliconFloorplan';
import { projects } from '@/lib/data';

const filters: FloorplanFilter[] = ['All', 'Hardware', 'Software', 'Profiles'];

export default function Projects() {
  const [filter, setFilter] = useState<FloorplanFilter>('All');
  return (
    <section id="projects" className="chapter" aria-label="Selected projects">
      <div className="section-wrapper">
        <div className="chapter-toolbar">
          <SectionTitle number="04" label="Projects">Selected work</SectionTitle>
          <div className="chapter-filters" role="group" aria-label="Filter projects">
            {filters.map(name => (
              <button key={name} aria-pressed={name === filter} onClick={() => setFilter(name)}>
                {name}
              </button>
            ))}
          </div>
        </div>
        <SiliconFloorplan activeFilter={filter} onSelectFilter={setFilter} />
        <div className="work-grid">
          {projects.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index}
              hidden={filter !== 'All' && (project.evidence ? 'Hardware' : ['Portfolio', 'Engineering Profile'].includes(project.title) ? 'Profiles' : 'Software') !== filter} />
          ))}
        </div>
      </div>
    </section>
  );
}
