'use client';
import { useEffect } from 'react';

const reflective = [
  '.project-card', '.portrait', '.badge-card', '.record', '.academic-path li',
  '.skill-groups button', '.stats > div', '.chapter-heading h2', '#hero h1',
  '#hero a', '.social-links a', '.email-line button', '.chapter-filters button',
].join(',');

const magneticSelector = [
  '#hero [class*="actions"] a',
  '.email-line button',
  '.palette-trigger',
  '.lab-overlay-btn',
].join(',');

// Track one reflective surface + optional magnetic button pull without invalidating global styles.
function followPointer() {
  let current: HTMLElement | null = null;
  let magTarget: HTMLElement | null = null;
  let x = 0, y = 0, frame = 0;

  function resetMag() {
    if (!magTarget) return;
    magTarget.style.removeProperty('--mag-x');
    magTarget.style.removeProperty('--mag-y');
    magTarget.removeAttribute('data-mag');
    magTarget = null;
  }

  function reset() {
    if (current) {
      current.removeAttribute('data-lit');
      for (const property of ['--light-x', '--light-y', '--lean-x', '--lean-y']) {
        current.style.removeProperty(property);
      }
      current = null;
    }
    resetMag();
  }

  function paint() {
    frame = 0;
    if (current) {
      const box = current.getBoundingClientRect();
      if (!box.width || !box.height) {
        current.removeAttribute('data-lit');
        current = null;
      } else {
        const u = (x - box.left) / box.width;
        const v = (y - box.top) / box.height;
        current.style.setProperty('--light-x', (u * 100).toFixed(2) + '%');
        current.style.setProperty('--light-y', (v * 100).toFixed(2) + '%');
        current.style.setProperty('--lean-x', (u - 0.5).toFixed(3));
        current.style.setProperty('--lean-y', (v - 0.5).toFixed(3));
        current.setAttribute('data-lit', '');
      }
    }

    if (magTarget) {
      const box = magTarget.getBoundingClientRect();
      if (!box.width || !box.height) {
        resetMag();
      } else {
        const dx = (x - (box.left + box.width / 2)) * 0.24;
        const dy = (y - (box.top + box.height / 2)) * 0.28;
        magTarget.style.setProperty('--mag-x', `${Math.max(-10, Math.min(10, dx)).toFixed(2)}px`);
        magTarget.style.setProperty('--mag-y', `${Math.max(-8, Math.min(8, dy)).toFixed(2)}px`);
        magTarget.setAttribute('data-mag', '');
      }
    }
  }

  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return reset();
    const target = e.target instanceof Element ? e.target : null;
    const next = target ? target.closest<HTMLElement>(reflective) : null;
    const nextMag = target ? target.closest<HTMLElement>(magneticSelector) : null;

    if (next !== current) {
      if (current) {
        current.removeAttribute('data-lit');
        for (const property of ['--light-x', '--light-y', '--lean-x', '--lean-y']) {
          current.style.removeProperty(property);
        }
      }
      current = next;
    }

    if (nextMag !== magTarget) {
      resetMag();
      magTarget = nextMag;
    }

    if (!current && !magTarget) return;
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  window.addEventListener('pointermove', move, options);
  document.documentElement.addEventListener('pointerleave', reset, options);
  window.addEventListener('blur', reset, options);
  window.addEventListener('scroll', reset, options);
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    reset();
  };
}

// Track live scroll velocity so CSS ribbons/ticker/accents react organically to scroll speed.
function trackScrollVelocity() {
  let lastY = window.scrollY;
  let lastT = performance.now();
  let smoothVel = 0;
  let raf = 0;

  const settle = () => {
    raf = 0;
    smoothVel *= 0.86;
    if (Math.abs(smoothVel) < 0.05) {
      smoothVel = 0;
      document.documentElement.style.setProperty('--scroll-vel', '0');
      return;
    }
    document.documentElement.style.setProperty('--scroll-vel', smoothVel.toFixed(2));
    raf = requestAnimationFrame(settle);
  };

  const onScroll = () => {
    const now = performance.now();
    const dt = Math.max(12, now - lastT);
    const dy = window.scrollY - lastY;
    const raw = Math.max(-28, Math.min(28, (dy / dt) * 14));
    smoothVel = smoothVel * 0.5 + raw * 0.5;
    lastY = window.scrollY;
    lastT = now;
    document.documentElement.style.setProperty('--scroll-vel', smoothVel.toFixed(2));
    if (!raf) raf = requestAnimationFrame(settle);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    document.documentElement.style.removeProperty('--scroll-vel');
  };
}

export default function ScrollEffects() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (any-pointer: fine)');
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = motion.matches ? followPointer() : undefined;
    };
    sync();
    motion.addEventListener('change', sync);
    return () => { stop?.(); motion.removeEventListener('change', sync); };
  }, []);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return trackScrollVelocity();
  }, []);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-reveal]'));
    if (!('IntersectionObserver' in window)) {
      targets.forEach(target => target.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.02 });

    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return null;
}
