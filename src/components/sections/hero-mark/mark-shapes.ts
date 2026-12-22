export type MarkInstance = 'splashM' | 'splashZ' | 'heroM' | 'heroZ';

export interface MarkShapeConfig {
  letter: 'M' | 'Z';
  path: string;
  /** Artwork scale inside its own square frame (0..1). */
  scale: number;
  /** Extra vector stroke in the 100-unit design grid. */
  boldness: number;
  /** Artwork center in the instance frame (0..1). */
  position: { x: number; y: number };
}

const M_SHAPE = 'M10 85V15H24L50 54L76 15H90V85H76V38L50 76L24 38V85Z';
const Z_SHAPE = 'M15 15H85V29L34 71H85V85H15V71L66 29H15Z';

/**
 * Per-instance control panel for the four logo letters.
 * Edit shape, scale, boldness, and position independently for each one.
 */
export const markShapes: Record<MarkInstance, MarkShapeConfig> = {
  splashM: {
    letter: 'M',
    path: M_SHAPE,
    scale: 0.98,
    boldness: 0.6,
    position: { x: 0.5, y: 0.5 },
  },
  splashZ: {
    letter: 'Z',
    path: Z_SHAPE,
    scale: 0.98,
    boldness: 0.6,
    position: { x: 0.5, y: 0.5 },
  },
  heroM: {
    letter: 'M',
    path: M_SHAPE,
    scale: 0.98,
    boldness: 0.6,
    position: { x: 0.5, y: 0.5 },
  },
  heroZ: {
    letter: 'Z',
    path: Z_SHAPE,
    scale: 0.98,
    boldness: 0.6,
    position: { x: 0.5, y: 0.5 },
  },
};
