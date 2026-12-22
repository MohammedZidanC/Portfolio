'use client';

import { useEffect, useState } from 'react';
import styles from './DieTelemetry.module.css';

interface SectionItem {
  id: string;
  label: string;
}

interface Props {
  sections: SectionItem[];
  hidden?: boolean;
}

export default function DieTelemetry({ sections, hidden = false }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

      const line = window.innerHeight * 0.4;
      let current = 0;
      for (let i = 0; i < sections.length; i++) {
        const el = document.getElementById(sections[i].id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      }
      setActiveIndex(current);
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [sections]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const formatIndex = (index: number) => String(index).padStart(2, '0');
  const displayIndex = hovered ?? activeIndex;

  return (
    <aside
      className={styles.rail}
      data-hidden={hidden}
      aria-label="Section telemetry index"
    >
      <div className={styles.readout} aria-hidden="true">
        <span className={styles.coord}>{formatIndex(displayIndex)}</span>
        <span className={styles.pct}>{String(Math.round(progress * 100)).padStart(3, '0')}%</span>
      </div>

      <nav className={styles.track} aria-label="Quick section jump">
        <div className={styles.spine} aria-hidden="true">
          <span
            className={styles.needle}
            style={{ transform: `scaleY(${progress})` }}
          />
        </div>

        <ul className={styles.ticks}>
          {sections.map((section, index) => {
            const isActive = index === activeIndex;
            return (
              <li key={section.id} className={styles.item}>
                <button
                  type="button"
                  className={styles.tickButton}
                  data-active={isActive}
                  onClick={() => jumpTo(section.id)}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  aria-label={`Jump to ${section.label}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className={styles.label}>
                    <em>{formatIndex(index)}</em> {section.label}
                  </span>
                  <span className={styles.mark} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
