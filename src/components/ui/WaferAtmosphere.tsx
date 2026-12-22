'use client';

import { useEffect, useRef } from 'react';
import styles from './WaferAtmosphere.module.css';

export default function WaferAtmosphere() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    let raf = 0;
    let targetX = 50;
    let targetY = 38;
    let curX = 50;
    let curY = 38;
    let targetScroll = 0;
    let curScroll = 0;

    const updateVars = () => {
      raf = 0;
      curX += (targetX - curX) * 0.09;
      curY += (targetY - curY) * 0.09;
      curScroll += (targetScroll - curScroll) * 0.1;

      root.style.setProperty('--opt-x', `${curX.toFixed(2)}%`);
      root.style.setProperty('--opt-y', `${curY.toFixed(2)}%`);
      root.style.setProperty('--opt-nx', `${((curX - 50) / 50).toFixed(3)}`);
      root.style.setProperty('--opt-scroll', curScroll.toFixed(4));

      if (
        Math.abs(targetX - curX) > 0.04 ||
        Math.abs(targetY - curY) > 0.04 ||
        Math.abs(targetScroll - curScroll) > 0.0004
      ) {
        raf = window.requestAnimationFrame(updateVars);
      }
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(updateVars);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = (e.clientX / Math.max(1, window.innerWidth)) * 100;
      targetY = (e.clientY / Math.max(1, window.innerHeight)) * 100;
      schedule();
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / max));
      schedule();
    };

    onScroll();
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.atmosphere} aria-hidden="true">
      {/* Cursor-coupled studio softbox keylight & cool rim caustic */}
      <div className={styles.keylight} />

      {/* Scroll-swept diagonal anamorphic studio light shafts */}
      <div className={styles.shaftWarm} />
      <div className={styles.shaftCool} />

      {/* Subtle optical lens vignette */}
      <div className={styles.vignette} />
    </div>
  );
}
