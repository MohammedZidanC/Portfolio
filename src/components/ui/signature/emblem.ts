export type Point = readonly [number, number];

export interface EmblemPart {
  id: string;
  points: readonly Point[];
  kind: 'letter' | 'frame';
  /** Staggered closure order; the outer housing locks last. */
  order: number;
}

const corner: Point[] = [[6, 43], [6, 22], [22, 6], [43, 6], [43, 9.1], [23.3, 9.1], [9.1, 23.3], [9.1, 43]];

function rotateCorner(point: Point, turn: number): Point {
  let [x, y] = point;
  for (let i = 0; i < turn; i++) [x, y] = [100 - y, x];
  return [x, y];
}

/** One design grid for the machined 3D sculpture and permanent navigation mark. */
export const emblemParts: readonly EmblemPart[] = [
  { id: 'm-west', kind: 'letter', order: 0, points: [[16, 67], [16, 32], [22.4, 32], [22.4, 67]] },
  { id: 'm-east', kind: 'letter', order: 1, points: [[42.6, 32], [49, 32], [49, 67], [42.6, 67]] },
  { id: 'm-fold-west', kind: 'letter', order: 3, points: [[22.4, 32], [32.5, 47], [32.5, 58], [22.4, 42.5]] },
  { id: 'm-fold-east', kind: 'letter', order: 4, points: [[42.6, 32], [42.6, 42.5], [32.5, 58], [32.5, 47]] },
  { id: 'z-north', kind: 'letter', order: 2, points: [[55, 32], [84, 32], [84, 39], [55, 39]] },
  { id: 'z-diagonal', kind: 'letter', order: 5, points: [[76, 39], [84, 39], [63, 60], [55, 60]] },
  { id: 'z-south', kind: 'letter', order: 1, points: [[55, 60], [84, 60], [84, 67], [55, 67]] },
  ...Array.from({ length: 4 }, (_, turn): EmblemPart => ({
    id: `housing-${turn}`, kind: 'frame', order: 6 + turn * 0.35,
    points: corner.map(point => rotateCorner(point, turn)),
  })),
];

export const polygonPoints = (points: readonly Point[]) => points.map(point => point.join(',')).join(' ');

/** Final projection gate: 10 world units correspond to the 100-unit design grid. */
export const FILM_GATE = 14.2;
export const EMBLEM_FRACTION = 10 / FILM_GATE;
