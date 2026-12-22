'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

// UI layer
import Loader            from '@/components/ui/Loader';
import ScrollProgress    from '@/components/ui/ScrollProgress';
import Navigation        from '@/components/ui/Navigation';
import ScrollEffects     from '@/components/ui/ScrollEffects';
import CircuitField        from '@/components/ui/CircuitField';
import WaferAtmosphere     from '@/components/ui/WaferAtmosphere';
import ClickPulse          from '@/components/ui/ClickPulse';
import DieDivider          from '@/components/ui/DieDivider';
import DieTelemetry      from '@/components/ui/DieTelemetry';
import EngineeringTicker from '@/components/ui/EngineeringTicker';
import CommandPalette    from '@/components/ui/CommandPalette';

// Sections
import Hero           from '@/components/sections/Hero';
import About          from '@/components/sections/About';
import Skills         from '@/components/sections/Skills';
import Education      from '@/components/sections/Education';
import Projects       from '@/components/sections/Projects';
import Certifications from '@/components/sections/Certifications';
import Badges         from '@/components/sections/Badges';
import Contact        from '@/components/sections/Contact';
import Footer         from '@/components/sections/Footer';

// Client-only (needs browser APIs)
const Cursor  = dynamic(() => import('@/components/ui/Cursor'),  { ssr: false });

const NAV_SECTIONS = [
  { id: 'hero',           label: 'Home' },
  { id: 'about',          label: 'About' },
  { id: 'skills',         label: 'Skills' },
  { id: 'education',      label: 'Education' },
  { id: 'projects',       label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'badges',         label: 'Badges' },
  { id: 'contact',        label: 'Contact' },
];

export default function HomePage() {
  const [introPhase, setIntroPhase] = useState<'loading' | 'flight' | 'handoff' | 'ready'>('loading');
  const [loaderVisible, setLoaderVisible] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (contentRef.current) contentRef.current.inert = loaderVisible;
  }, [loaderVisible]);
  const startLogoFlight = useCallback(() => setIntroPhase('flight'), []);
  const landLogo = useCallback(() => setIntroPhase('handoff'), []);
  const replayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIntroPhase('loading');
    setLoaderVisible(true);
  }, []);
  const finishLoading = useCallback(() => {
    setIntroPhase('ready');
    setLoaderVisible(false);
  }, []);

  return (
    <>
      {/* Noise overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Loader — blocks everything until dismissed */}
      {loaderVisible && <Loader onFlightStart={startLogoFlight} onMarkLanded={landLogo} onDone={finishLoading} />}

      {/* Cursor (desktop only, client only) */}
      <Cursor />

      {/* Scroll progress bar */}
      <ScrollProgress />
      {!loaderVisible && <WaferAtmosphere />}
      {!loaderVisible && <CircuitField />}
      {!loaderVisible && <ClickPulse />}

      <div ref={contentRef}>
        {/* Navigation */}
        <Navigation sections={NAV_SECTIONS} introHidden={introPhase === 'loading' || introPhase === 'flight'} />
        <DieTelemetry sections={NAV_SECTIONS} hidden={introPhase !== 'ready'} />
        <CommandPalette sections={NAV_SECTIONS} onReplay={replayIntro} />
        <ScrollEffects />

        {/* Main content */}
        <div className="site-foreground">
          <main>
            <Hero introPhase={introPhase} onReplay={replayIntro} />
            <EngineeringTicker />
            <About />
            <DieDivider code="BLK · 02" label="TOOLKIT & CAPABILITIES" />
            <Skills />
            <DieDivider code="LOG · 03" label="ACADEMIC TIMELINE" />
            <Education />
            <DieDivider code="RTL · 04" label="SILICON & SOFTWARE BUILDS" />
            <Projects />
            <DieDivider code="VER · 05" label="VERIFIED CREDENTIALS" />
            <Certifications />
            <Badges />
            <DieDivider code="I/O · 07" label="DIRECT CHANNEL" />
            <Contact />
          </main>
          <Footer />
        </div>
      </div>
    </>
  );
}
