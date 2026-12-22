'use client';

import { useEffect, useRef } from 'react';
import type { SignatureScene } from '../ui/signature/signature-scene';
import styles from './Hero.module.css';

// The poster is rendered from the same camera and model at rest. Only
// allocate a live scene when a fine pointer actually moves over the hero.
export default function HeroChip({ ready }: { ready: boolean }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = stage.current;
    const hero = host?.closest('section');
    if (!ready || !host || !hero) return;
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (any-pointer: fine)');
    let scene: SignatureScene | undefined;
    let x = 0, y = 0, goalX = 0, goalY = 0;
    let frame = 0, last = 0;
    let closed = false, pending = false, visible = true, failed = false;

    function release() {
      cancelAnimationFrame(frame);
      frame = 0;
      scene?.dispose();
      scene = undefined;
      x = y = goalX = goalY = 0;
    }

    function render(now: number) {
      frame = 0;
      if (!scene || !visible) return;
      const blend = 1 - Math.exp(-Math.min(now-last,50)/135);
      last = now;
      x += (goalX - x)*blend;
      y += (goalY - y)*blend;
      scene.draw(8,x,y);
      if (Math.abs(goalX-x)+Math.abs(goalY-y) > .002) frame = requestAnimationFrame(render);
    }

    function schedule() {
      if (!frame && scene && visible) frame = requestAnimationFrame(render);
    }

    async function move(event: PointerEvent) {
      if (!visible || failed || !motion.matches || event.pointerType === 'touch') return;
      goalX = event.clientX/innerWidth*2-1;
      goalY = event.clientY/innerHeight*2-1;
      if (!scene && !pending) {
        pending = true;
        try {
          const { createSignatureScene } = await import('../ui/signature/signature-scene');
          if (closed || !visible || !motion.matches) return;
          scene = createSignatureScene(host!,null);
          host!.querySelector('canvas')?.addEventListener('webglcontextlost', release, { once:true });
        } catch {
          failed = true;
          release();
        } finally {
          pending = false;
        }
      }
      schedule();
    }

    function reset() {
      goalX = goalY = 0;
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) release();
    });
    observer.observe(hero);
    motion.addEventListener('change',release);
    hero.addEventListener('pointermove',move);
    hero.addEventListener('pointerleave',reset);
    return () => {
      closed = true;
      observer.disconnect();
      motion.removeEventListener('change',release);
      hero.removeEventListener('pointermove',move);
      hero.removeEventListener('pointerleave',reset);
      release();
    };
  },[ready]);

  return (
    <div data-chip="" aria-hidden="true">
      <div className={styles.stage} ref={stage} />
    </div>
  );
}
