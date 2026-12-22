import styles from './DieDivider.module.css';

interface Props {
  code: string;
  label: string;
}

export default function DieDivider({ code, label }: Props) {
  return (
    <div className={styles.divider} aria-hidden="true">
      <div className={styles.inner}>
        <span className={styles.tag}>
          <i className={styles.pip} />
          {code}
        </span>

        <span className={styles.rule}>
          <svg viewBox="0 0 800 12" preserveAspectRatio="none" className={styles.ruler}>
            <line x1="0" y1="6" x2="800" y2="6" stroke="rgba(255,255,255,0.085)" strokeWidth="1" />
            {Array.from({ length: 41 }, (_, i) => {
              const x = i * 20;
              const major = i % 5 === 0;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={major ? 1 : 3.5}
                  x2={x}
                  y2={major ? 11 : 8.5}
                  stroke={major ? 'rgba(223,185,131,0.34)' : 'rgba(255,255,255,0.1)'}
                  strokeWidth={major ? '1' : '0.7'}
                />
              );
            })}
          </svg>
        </span>

        <span className={styles.meta}>{label}</span>
      </div>
    </div>
  );
}
