'use client';
import { useEffect, useRef, useState } from 'react';
import SiteLogo from './SiteLogo';

interface Props {
  sections: { id: string; label: string }[];
  introHidden?: boolean;
}

export default function Navigation({ sections, introHidden = false }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targets = sections.map(({id}) => document.getElementById(id)).reverse();
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      // Track one reading line even when adjacent sections are both visible.
      const current = targets.find(el => el && el.getBoundingClientRect().top <= innerHeight * .38);
      setActiveSection(current?.id ?? 'hero');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sections]);

  useEffect(() => {
    if (mobileMenuRef.current) mobileMenuRef.current.inert = !mobileOpen;
  }, [mobileOpen]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-[5000] px-4 md:px-8 pt-2.5"
      >
        <div className={`nav-shell ${scrolled ? 'is-scrolled' : ''}`}>
          <div className="relative z-10 mx-auto px-5 md:px-7 h-full flex items-center justify-between">
          {/* Logo */}
          <SiteLogo scrolled={scrolled} introHidden={introHidden} onClick={() => scrollTo('hero')} />

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-3 lg:gap-6 xl:gap-8" aria-label="Main">
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className={`nav-link-underline font-mono text-xs tracking-widest uppercase transition-all duration-200 ${
                  activeSection === s.id ? 'active text-white' : 'text-[#b5b2ab] hover:text-white'
                }`}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('mz:open-palette'))}
              className="palette-trigger"
              aria-label="Open quick navigation (Ctrl+K)"
              title="Quick jump (Ctrl+K)"
            >
              <span>⌘</span>K
            </button>
          </nav>

          {/* Hamburger */}
          <button
            className="md:hidden flex flex-col gap-[5px] p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <span
              className="block h-px w-6 bg-white transition-transform duration-300"
              style={{ transform: mobileOpen ? 'rotate(45deg) translate(3.5px, 3.5px)' : 'none' }}
            />
            <span
              className="block h-px bg-white transition-all duration-300"
              style={{ width: mobileOpen ? '1.5rem' : '1rem', transform: mobileOpen ? 'rotate(-45deg) translate(3.5px, -3.5px)' : 'none' }}
            />
          </button>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      <div
        ref={mobileMenuRef}
        className="fixed inset-0 z-[4900] flex flex-col items-start justify-center px-8"
        aria-hidden={!mobileOpen}
        style={{
          background: 'var(--bg-primary)',
          clipPath: mobileOpen ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
          transition: 'clip-path 0.75s cubic-bezier(0.86,0,0.07,1)',
          pointerEvents: mobileOpen ? 'auto' : 'none',
        }}
      >
        <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
          {sections.map((s, i) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className="text-left font-display text-5xl font-bold"
              style={{
                fontFamily: 'var(--font-display)',
                color: activeSection === s.id ? 'var(--accent-primary)' : 'var(--text-primary)',
                transform: mobileOpen ? 'translateY(0)' : 'translateY(40px)',
                opacity: mobileOpen ? 1 : 0,
                transition: `transform 0.5s cubic-bezier(0.16,1,0.3,1) ${i * 0.07}s, opacity 0.5s ease ${i * 0.07}s`,
              }}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
