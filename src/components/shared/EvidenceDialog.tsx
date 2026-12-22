'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './EvidenceDialog.module.css';

export type EvidenceTab = 'architecture' | 'schematic' | 'waveform' | 'report';

export interface HardwareProject {
  title: string;
  year: string;
  image: string;
  source?: string | null;
  tech: string[];
  evidence: {
    report: string;
    waveform: string;
    schematic: string;
  };
}

interface Props {
  project: HardwareProject;
  open: boolean;
  initialTab?: EvidenceTab;
  onClose: () => void;
}

const TABS: { id: EvidenceTab; label: string }[] = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'schematic', label: 'RTL Schematic' },
  { id: 'waveform', label: 'Waveform' },
  { id: 'report', label: 'Report PDF' },
];

export default function EvidenceDialog({ project, open, initialTab = 'waveform', onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<EvidenceTab>(initialTab);
  const [graticule, setGraticule] = useState(true);
  const [loupe, setLoupe] = useState<{ x: number; y: number; active: boolean }>({ x: 50, y: 50, active: false });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setTab(initialTab);
      if (!dialog.open) {
        document.body.classList.add('certificate-open');
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.classList.remove('certificate-open');
    };
  }, [open, initialTab]);

  const activeSrc =
    tab === 'architecture' ? project.image
    : tab === 'schematic' ? project.evidence.schematic
    : tab === 'waveform' ? project.evidence.waveform
    : project.evidence.report;

  const isImage = tab !== 'report';
  const isDiagram = tab === 'architecture';

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupe({ x, y, active: true });
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`lab-title-${project.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onClose={() => {
        document.body.classList.remove('certificate-open');
        onClose();
      }}
    >
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>
            <i aria-hidden="true" /> HARDWARE LAB INSPECTOR · {project.year}
          </p>
          <h2 id={`lab-title-${project.title}`}>{project.title}</h2>
        </div>
        <button
          type="button"
          className={styles.close}
          onClick={() => dialogRef.current?.close()}
          aria-label="Close hardware lab inspector"
        >
          ×
        </button>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist" aria-label="Evidence views">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={styles.tab}
              onClick={() => { setTab(t.id); setLoupe((l) => ({ ...l, active: false })); }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.tools}>
          {tab === 'waveform' && (
            <button
              type="button"
              className={styles.toolBtn}
              aria-pressed={graticule}
              onClick={() => setGraticule((g) => !g)}
            >
              Grid {graticule ? 'ON' : 'OFF'}
            </button>
          )}
          <a href={activeSrc} target="_blank" rel="noopener noreferrer" className={styles.rawLink}>
            Open file ↗
          </a>
        </div>
      </div>

      <div className={styles.viewport}>
        {isImage ? (
          <div
            className={styles.stage}
            onPointerMove={onMove}
            onPointerLeave={() => setLoupe((l) => ({ ...l, active: false }))}
          >
            {/* Precision corner reticles */}
            <span className={styles.reticleTL} aria-hidden="true" />
            <span className={styles.reticleTR} aria-hidden="true" />
            <span className={styles.reticleBL} aria-hidden="true" />
            <span className={styles.reticleBR} aria-hidden="true" />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSrc}
              alt={`${project.title} ${tab}`}
              className={`${styles.image} ${isDiagram ? styles.diagram : ''}`}
            />

            {tab === 'waveform' && graticule && <div className={styles.graticule} aria-hidden="true" />}

            {loupe.active && (
              <div
                className={styles.loupe}
                aria-hidden="true"
                style={{
                  left: `${loupe.x}%`,
                  top: `${loupe.y}%`,
                  backgroundImage: `url("${activeSrc}")`,
                  backgroundPosition: `${loupe.x}% ${loupe.y}%`,
                  filter: isDiagram ? 'invert(1) grayscale(1) sepia(0.42)' : 'none',
                }}
              />
            )}
          </div>
        ) : (
          <iframe
            src={project.evidence.report}
            title={`${project.title} technical report PDF`}
            className={styles.pdf}
          />
        )}
      </div>

      <footer className={styles.footer}>
        <div className={styles.meta}>
          {project.tech.slice(0, 4).map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <div className={styles.footRight}>
          {isImage && <span className={styles.hint}>HOVER TO MAGNIFY 2.4×</span>}
          {project.source && (
            <a href={project.source} target="_blank" rel="noopener noreferrer">
              Source repository ↗
            </a>
          )}
        </div>
      </footer>
    </dialog>
  );
}
