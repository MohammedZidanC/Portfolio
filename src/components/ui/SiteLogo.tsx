'use client';
import { useEffect, useState } from 'react';
import styles from './SiteLogo.module.css';
import EmblemArtwork from './signature/EmblemArtwork';

interface SiteLogoProps {
  scrolled: boolean;
  onClick: () => void;
  introHidden?: boolean;
}

export default function SiteLogo({ scrolled, onClick, introHidden = false }: SiteLogoProps) {
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    if (!clicking) return;
    const timer = window.setTimeout(() => setClicking(false), 560);
    return () => window.clearTimeout(timer);
  }, [clicking]);

  return (
    <button
      type="button"
      className={styles.button}
      data-scrolled={scrolled}
      data-clicking={clicking}
      data-intro-hidden={introHidden}
      onClick={() => { setClicking(true); onClick(); }}
      aria-label="MZ — back to top"
    >
      <EmblemArtwork className={styles.mark} data-intro-logo-target="true" />
      <span className={styles.glint} aria-hidden="true" />
    </button>
  );
}
