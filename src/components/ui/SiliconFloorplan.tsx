'use client';

import { useState } from 'react';
import styles from './SiliconFloorplan.module.css';

export type FloorplanFilter = 'All' | 'Hardware' | 'Software' | 'Profiles';

interface DieBlock {
  id: string;
  code: string;
  name: string;
  spec: string;
  filter: FloorplanFilter;
  area: string;
  tone: 'gold' | 'titanium' | 'copper';
}

const BLOCKS: DieBlock[] = [
  { id: 'alu', code: 'RTL_00', name: '4-bit ALU', spec: 'DATAFLOW · 2048 VEC TB', filter: 'Hardware', area: 'alu', tone: 'gold' },
  { id: 'fsm', code: 'RTL_01', name: 'Traffic FSM', spec: 'MOORE · 4-STATE SEQ', filter: 'Hardware', area: 'fsm', tone: 'gold' },
  { id: 'ai', code: 'ML_02', name: 'NYX & Health AI', spec: 'GEMMA 2B · GEMINI API', filter: 'Software', area: 'ai', tone: 'copper' },
  { id: 'web', code: 'SYS_03', name: 'VANTAGE', spec: 'FLASK · SQLITE · MAP UI', filter: 'Software', area: 'web', tone: 'titanium' },
  { id: 'app', code: 'APP_04', name: 'FileSnap', spec: 'FLUTTER · OFFLINE PDF', filter: 'Software', area: 'app', tone: 'titanium' },
  { id: 'todo', code: 'UTL_05', name: 'To-Do Engine', spec: 'PYTHON · STATE MGMT', filter: 'Software', area: 'todo', tone: 'titanium' },
  { id: 'prof', code: 'IO_06', name: 'Portfolio & Profile', spec: 'NEXT.JS · THREE.JS · RTL', filter: 'Profiles', area: 'prof', tone: 'copper' },
];

interface Props {
  activeFilter: string;
  onSelectFilter: (filter: FloorplanFilter) => void;
}

export default function SiliconFloorplan({ activeFilter, onSelectFilter }: Props) {
  const [hovered, setHovered] = useState<DieBlock | null>(null);
  const inspected = hovered ?? BLOCKS.find((b) => activeFilter !== 'All' && b.filter === activeFilter) ?? null;

  return (
    <div className={styles.wrapper} role="region" aria-label="Interactive ASIC die floorplan navigation">
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.led} aria-hidden="true" />
          <span className={styles.title}>SILICON FLOORPLAN</span>
          <span className={styles.dim}>DIE REV 2.6 · 9 BLOCKS</span>
        </div>
        <div className={styles.status} aria-live="polite">
          {inspected ? (
            <>
              <em>{inspected.code}</em> {inspected.name} — {inspected.spec}
            </>
          ) : (
            'CLICK A DIE BLOCK TO FILTER WORK'
          )}
        </div>
      </div>

      <div className={styles.package}>
        {/* Outer gold bond-pad ticks */}
        <span className={styles.pinsTop} aria-hidden="true" />
        <span className={styles.pinsBottom} aria-hidden="true" />
        <span className={styles.pinsLeft} aria-hidden="true" />
        <span className={styles.pinsRight} aria-hidden="true" />

        <div className={styles.die}>
          {BLOCKS.map((block) => {
            const isSelected = activeFilter !== 'All' && activeFilter === block.filter;
            const isDimmed = activeFilter !== 'All' && activeFilter !== block.filter;
            return (
              <button
                key={block.id}
                type="button"
                className={`${styles.block} ${styles[block.area]} ${styles[block.tone]}`}
                data-selected={isSelected}
                data-dimmed={isDimmed}
                onMouseEnter={() => setHovered(block)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(block)}
                onBlur={() => setHovered(null)}
                onClick={() => onSelectFilter(activeFilter === block.filter ? 'All' : block.filter)}
                aria-label={`${block.name}, ${block.filter} block. Click to filter projects.`}
                aria-pressed={isSelected}
              >
                <span className={styles.blockCode}>{block.code}</span>
                <strong className={styles.blockName}>{block.name}</strong>
                <span className={styles.blockFilter}>{block.filter}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
