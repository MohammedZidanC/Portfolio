'use client';

import { useEffect, useRef, useState } from 'react';
import EmblemArtwork from './signature/EmblemArtwork';
import { EMBLEM_FRACTION } from './signature/emblem';
import { createSignatureScene, type SignatureScene } from './signature/signature-scene';
import styles from './SignatureIntro.module.css';

interface LoaderProps {
  onFlightStart: () => void;
  onMarkLanded: () => void;
  onDone: () => void;
}

const ASSEMBLY_SECONDS = 3.16;
const FLIGHT_MS = 730;
type RenderMode = 'pending' | '3d' | 'fallback' | 'still';

export default function Loader({ onFlightStart, onMarkLanded, onDone }: LoaderProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const [running, setRunning] = useState(false);
  const [renderMode, setRenderMode] = useState<RenderMode>('pending');
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    document.body.classList.add('loading');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scene: SignatureScene | undefined;
    let frame = 0;
    let initFrame = 0;
    let watchdog = 0;
    let landTimer = 0;
    let doneTimer = 0;
    let flight: Animation | undefined;
    let startedAt = 0;
    let finished = false;
    let resolved = false;
    const intro = stageRef.current?.parentElement;
    intro?.removeAttribute('data-resolved');
    let active = true;
    const selectMode = (mode: RenderMode) => {
      if (active) setRenderMode(mode);
    };

    const beginFlight = (immediate = false) => {
      if (!active || finished) return;
      finished = true;
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(initFrame);
      window.clearTimeout(watchdog);

      onFlightStart();
      const stage = stageRef.current;
      const target = document.querySelector<HTMLElement>('[data-intro-logo-target]');
      let duration = 0;
      if (!immediate && !motion.matches && stage && target) {
        // Match the front-on projection to the lightweight navigation artwork.
        try { scene?.draw(ASSEMBLY_SECONDS); } catch {
          scene?.dispose();
          scene = undefined;
          selectMode('still');
        }
        const from = stage.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        if (from.width && to.width && typeof stage.animate === 'function') {
          const dx = to.left + to.width / 2 - from.left - from.width / 2;
          const dy = to.top + to.height / 2 - from.top - from.height / 2;
          const scale = to.width / (from.width * EMBLEM_FRACTION);
          duration = FLIGHT_MS;
          flight = stage.animate([
            { transform: 'translate(-50%, -50%) translate3d(0, 0, 0) scale(1)', offset: 0 },
            { transform: `translate(-50%, -50%) translate3d(${dx * 0.12}px, ${dy * 0.08}px, 0) scale(.78)`, offset: .22 },
            { transform: `translate(-50%, -50%) translate3d(${dx}px, ${dy}px, 0) scale(${scale})`, offset: 1 },
          ], { duration, easing: 'cubic-bezier(.55,.04,.19,1)', fill: 'forwards' });
        }
      }
      if (!duration && stage) stage.style.opacity = '0';
      setExiting(true);
      landTimer = window.setTimeout(() => {
        if (!active) return;
        onMarkLanded();
        if (stage) stage.style.opacity = '0';
      }, duration);
      doneTimer = window.setTimeout(() => {
        if (!active) return;
        document.body.classList.remove('loading');
        onDone();
      }, duration + (immediate || motion.matches ? 30 : 90));
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (!finished) {
        scene?.dispose();
        scene = undefined;
        selectMode('still');
      }
    };

    const tick = (now: number) => {
      if (!active || finished) return;
      if (!startedAt) startedAt = now;
      const seconds = (now - startedAt) / 1000;
      if (seconds >= ASSEMBLY_SECONDS) { beginFlight(); return; }
      if (!resolved && seconds >= 2.8) {
        resolved = true;
        intro?.setAttribute('data-resolved', 'true');
      }
      try { scene?.draw(seconds); } catch {
        scene?.dispose();
        scene = undefined;
        selectMode('still');
      }
      frame = window.requestAnimationFrame(tick);
    };

    skipRef.current = () => beginFlight(true);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); beginFlight(true); }
    };
    const onMotionChange = () => { if (motion.matches) beginFlight(true); };
    window.addEventListener('keydown', onKeyDown);
    motion.addEventListener('change', onMotionChange);
    const host = canvasRef.current;
    host?.addEventListener('webglcontextlost', onContextLost, true);

    // Always release the page even if rendering is suspended or context creation fails.
    watchdog = window.setTimeout(() => beginFlight(true), 5200);
    if (motion.matches) {
      selectMode('still');
      setRunning(true);
      window.clearTimeout(watchdog);
      watchdog = window.setTimeout(() => beginFlight(true), 320);
    } else {
      initFrame = window.requestAnimationFrame(() => {
        if (!active || finished) return;
        try {
          if (!host || !stageRef.current) throw new Error('Missing render host');
          scene = createSignatureScene(host, stageRef.current);
          selectMode('3d');
        } catch {
          selectMode('fallback');
        }
        setRunning(true);
        frame = window.requestAnimationFrame(tick);
      });
    }

    return () => {
      active = false;
      skipRef.current = () => {};
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(initFrame);
      window.clearTimeout(watchdog);
      window.clearTimeout(landTimer);
      window.clearTimeout(doneTimer);
      flight?.cancel();
      window.removeEventListener('keydown', onKeyDown);
      motion.removeEventListener('change', onMotionChange);
      host?.removeEventListener('webglcontextlost', onContextLost, true);
      scene?.dispose();
      document.body.classList.remove('loading');
    };
  }, [onFlightStart, onMarkLanded, onDone]);

  return (
    <div
      className={styles.intro}
      data-running={running}
      data-mode={renderMode}
      data-exiting={exiting}
      role="dialog"
      aria-modal="true"
      aria-label="Opening Mohammed Zidan C's portfolio"
    >
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.atmosphere} />
        <div className={styles.canvas} ref={canvasRef} />
      </div>

      <div className={styles.stage} ref={stageRef} aria-hidden="true">
        <EmblemArtwork className={styles.fallback} />
      </div>

      <div className={styles.signature}>
        <p className={styles.name} aria-label="Mohammed Zidan C">
          <span><span>Mohammed</span></span>
          <span><span>Zidan C</span></span>
        </p>
      </div>
      <button type="button" className={styles.skip} onClick={() => skipRef.current()}>
        Skip intro <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
