'use client';

import styles from './EngineeringTicker.module.css';

const ITEMS = [
  'VERILOG HDL',
  'RTL ARCHITECTURE',
  'FINITE STATE MACHINES',
  'CMOS LOGIC',
  'ASIC VERIFICATION',
  'TIMING CLOSURE',
  'COMPUTER ARCHITECTURE',
  'MODELSIM & XILINX ISE',
  'SIGNALS & SYSTEMS',
  'DIGITAL IC DESIGN',
];

export default function EngineeringTicker() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className={styles.band} aria-hidden="true">
      <div className={styles.fadeLeft} />
      <div className={styles.fadeRight} />
      <div className={styles.track}>
        {repeated.map((item, i) => (
          <span className={styles.item} key={`${item}-${i}`}>
            <span className={styles.word}>{item}</span>
            <i className={styles.diamond} />
          </span>
        ))}
      </div>
    </div>
  );
}
