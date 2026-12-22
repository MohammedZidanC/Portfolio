'use client';

import { useEffect, useState } from 'react';
import styles from './ClickPulse.module.css';

interface Pulse {
  id: number;
  x: number;
  y: number;
}

export default function ClickPulse() {
  const [pulses, setPulses] = useState<Pulse[]>([]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    let counter = 0;

    const onClick = (e: PointerEvent) => {
      if (e.button !== 0 || motion.matches) return;
      const id = ++counter;
      const pulse: Pulse = { id, x: e.clientX, y: e.clientY };
      setPulses((prev) => [...prev.slice(-4), pulse]);
      window.setTimeout(() => {
        setPulses((prev) => prev.filter((item) => item.id !== id));
      }, 820);
    };

    window.addEventListener('pointerdown', onClick, { passive: true });
    return () => window.removeEventListener('pointerdown', onClick);
  }, []);

  if (pulses.length === 0) return null;

  return (
    <div className={styles.layer} aria-hidden="true">
      {pulses.map((p) => (
        <span
          key={p.id}
          className={styles.burst}
          style={{ left: p.x, top: p.y }}
        >
          <i className={styles.ringOuter} />
          <i className={styles.ringInner} />
          <i className={styles.core} />
          {Array.from({ length: 6 }, (_, i) => (
            <b
              key={i}
              className={styles.spark}
              style={{ transform: `rotate(${i * 60 + 18}deg)` }}
            />
          ))}
        </span>
      ))}
    </div>
  );
}
