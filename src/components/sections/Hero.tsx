'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { personal } from '@/lib/data';
import HeroChip from './HeroChip';
import styles from './Hero.module.css';

type Props = {
  introPhase: 'loading' | 'flight' | 'handoff' | 'ready';
  onReplay: () => void;
};

export default function Hero({ introPhase, onReplay }: Props) {
  const [first, ...rest] = personal.full_name.split(' ');
  const [istTime, setIstTime] = useState<string>('');

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const update = () => setIstTime(formatter.format(new Date()));
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="hero" aria-labelledby="hero-title" className={styles.hero} data-reveal={introPhase !== 'loading'}>
      <HeroChip ready={introPhase === 'ready'} />
      <div className={styles.copy} data-copy="">
        <p className={styles.role}>{personal.tagline_line1}</p>
        <h1 id="hero-title" className={styles.name}>
          <span>{first}</span>{' '}
          <span>{rest.join(' ')}<i aria-hidden="true">.</i></span>
        </h1>
        <p className={styles.focus}>VLSI <i /> RTL Design <i /> Digital Logic</p>
        <div className={styles.actions}>
          <a href="#projects">View my work
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 19 19 5M5 5h14v14"/>
            </svg>
          </a>
          <a href="#contact">Get in touch</a>
        </div>
      </div>
      <div className={styles.links}>
        <a href="#about" className={styles.about}>
          <Image src={personal.photo} width={36} height={36} alt="" />About me
        </a>
        <a href={personal.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.25.8-.56v-2.18c-3.25.7-3.93-1.37-3.93-1.37-.53-1.36-1.3-1.72-1.3-1.72-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.8 2.73 1.28 3.4.98.1-.76.41-1.28.74-1.58-2.59-.3-5.31-1.3-5.31-5.77 0-1.27.45-2.32 1.2-3.13-.12-.3-.52-1.49.12-3.1 0 0 .98-.32 3.21 1.2a11 11 0 0 1 5.84 0c2.23-1.52 3.21-1.2 3.21-1.2.64 1.61.24 2.8.12 3.1.75.81 1.2 1.86 1.2 3.13 0 4.48-2.73 5.47-5.32 5.76.42.36.79 1.07.79 2.16v3.23c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>
          </svg>
        </a>
        <a href={personal.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M2 0h20a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2Zm1.6 9v11.5H7V9Zm1.7-5.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM9.4 9v11.5H13v-5.7c0-1.5.3-3 2.1-3 1.9 0 1.9 1.8 1.9 3.1v5.6h3.6v-6.3c0-3.1-.7-5.5-4.3-5.5-1.7 0-2.9.9-3.5 1.9V9Z"/>
          </svg>
        </a>
        {istTime && (
          <span className={styles.clock} title="Local time in Chennai, India">
            <i aria-hidden="true" />
            <span>CHE · {istTime} IST</span>
          </span>
        )}
        <button type="button" onClick={onReplay}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M3 4v6h6M3.4 10a8.8 8.8 0 1 1 1.8 8"/>
          </svg>
          Replay intro
        </button>
      </div>
    </section>
  );
}
