'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { certifications, personal, projects } from '@/lib/data';
import styles from './CommandPalette.module.css';

interface Action {
  id: string;
  group: 'Sections' | 'Projects' | 'Credentials' | 'Actions';
  label: string;
  hint?: string;
  keywords: string;
  run: () => void;
}

interface Props {
  sections: { id: string; label: string }[];
  onReplay: () => void;
}

export default function CommandPalette({ sections, onReplay }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const actions = useMemo<Action[]>(() => {
    const scrollTo = (id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    const sectionActions: Action[] = sections.map((s, i) => ({
      id: `sec-${s.id}`,
      group: 'Sections',
      label: s.label,
      hint: String(i).padStart(2, '0'),
      keywords: `${s.id} ${s.label} section jump`,
      run: () => scrollTo(s.id),
    }));

    const projectActions: Action[] = projects.map((p) => ({
      id: `proj-${p.title}`,
      group: 'Projects',
      label: p.title,
      hint: p.year,
      keywords: `${p.title} ${p.tech.join(' ')} ${p.description} project`,
      run: () => {
        if (p.live) window.open(p.live, '_blank', 'noopener,noreferrer');
        else if (p.source) window.open(p.source, '_blank', 'noopener,noreferrer');
        else scrollTo('projects');
      },
    }));

    const certActions: Action[] = certifications.slice(0, 8).map((c) => ({
      id: `cert-${c.title}`,
      group: 'Credentials',
      label: c.title,
      hint: c.issuer,
      keywords: `${c.title} ${c.issuer} ${c.tags.join(' ')} certificate credential`,
      run: () => scrollTo('certifications'),
    }));

    const quickActions: Action[] = [
      {
        id: 'act-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: personal.email,
        keywords: 'email mail contact copy',
        run: async () => {
          try {
            await navigator.clipboard.writeText(personal.email);
            setToast('Email copied to clipboard');
            setTimeout(() => setToast(''), 2200);
          } catch {
            scrollTo('contact');
          }
        },
      },
      {
        id: 'act-github',
        group: 'Actions',
        label: 'Open GitHub profile',
        hint: '↗',
        keywords: 'github code source repositories',
        run: () => window.open(personal.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'act-linkedin',
        group: 'Actions',
        label: 'Open LinkedIn profile',
        hint: '↗',
        keywords: 'linkedin career profile connect',
        run: () => window.open(personal.linkedin, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'act-replay',
        group: 'Actions',
        label: 'Replay 3D chip intro',
        hint: '↺',
        keywords: 'replay intro 3d loader chip animation',
        run: () => onReplay(),
      },
    ];

    return [...sectionActions, ...quickActions, ...projectActions, ...certActions];
  }, [sections, onReplay]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => `${a.label} ${a.hint ?? ''} ${a.keywords}`.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustomOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('mz:open-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mz:open-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery('');
      if (!dialog.open) {
        document.body.classList.add('certificate-open');
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.classList.remove('certificate-open');
    };
  }, [open]);

  const execute = (action: Action) => {
    setOpen(false);
    setTimeout(() => action.run(), 40);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault();
      execute(filtered[active]);
    }
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Quick navigation command palette"
        onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        onClose={() => { document.body.classList.remove('certificate-open'); setOpen(false); }}
      >
        <div className={styles.searchRow}>
          <span className={styles.prompt} aria-hidden="true">›</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Jump to section, project, credential, or action…"
            className={styles.input}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className={styles.kbd}>ESC</kbd>
        </div>

        <div className={styles.results} role="listbox" aria-label="Search results">
          {filtered.length === 0 ? (
            <p className={styles.empty}>No matching entries for “{query}”.</p>
          ) : (
            filtered.map((item, index) => {
              const showGroup = index === 0 || filtered[index - 1].group !== item.group;
              return (
                <div key={item.id}>
                  {showGroup && <p className={styles.groupLabel}>{item.group}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={styles.item}
                    data-active={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => execute(item)}
                  >
                    <span className={styles.itemLabel}>{item.label}</span>
                    {item.hint && <span className={styles.itemHint}>{item.hint}</span>}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <footer className={styles.footer}>
          <span><kbd>↑↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span className={styles.brand}>MZ · WAFER INDEX</span>
        </footer>
      </dialog>

      {toast && (
        <div className={styles.toast} role="status">
          <i aria-hidden="true" /> {toast}
        </div>
      )}
    </>
  );
}
