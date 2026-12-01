import { dot, oval, path } from '../shared/svg';

const INK = '#2b2b33';

/** Piezas de una criatura, de la de más atrás a la de más delante, en un lienzo de 200 × 200. */
export interface Pieces {
  back: string;
  ears: string;
  body: string;
  front: string;
  head: string;
  marks: string;
  face: string;
}

export type Draw = (edge: string) => Pieces;
type Part = (edge: string) => string;

/** El mismo trazo a los dos lados. */
export const both = (body: string) => `${body}<g transform="translate(200 0) scale(-1 1)">${body}</g>`;

/** Línea gruesa con contorno: rabos, brazos y antenas. */
export const rope = (d: string, fill: string, edge: string, line = 11) =>
  path(d, 'none', edge, line + 6) + path(d, 'none', fill, line);

/** Manchas: centro y radio. */
export const spots = (list: readonly (readonly [number, number, number])[], color: string) =>
  list.map(([x, y, r]) => dot(x, y, r, color)).join('');

const eyeSpots = (x: number, gap: number) => [x - gap, x + gap];

const asleep = (x: number, y: number, gap: number) =>
  eyeSpots(x, gap)
    .map((eye) => path(`M${eye - 8} ${y}q8 8 16 0`, 'none', INK, 4))
    .join('');

/** Ojos abiertos; tapan los cerrados. Con pico no hay sonrisa. */
function awake(x: number, y: number, gap: number, smile: number | null): string {
  const eyes = eyeSpots(x, gap).map(
    (eye) => dot(eye, y, 13, '#ffffff', INK, 3) + dot(eye, y + 1, 7, INK) + dot(eye - 2, y - 2, 3, '#ffffff'),
  );
  const mouth = smile === null ? '' : path(`M${x - 11} ${smile}q11 14 22 0z`, '#d9485f', INK);
  return eyes.join('') + mouth;
}

export interface Buddy {
  fur: string;
  light: string;
  /** Color del cuerpo, si no es el del pelo. */
  clothes?: string;
  back?: Part;
  ears: Part;
  marks: Part;
  /** Con pico: ni hocico ni sonrisa. */
  beak?: boolean;
}

/** Animal sentado, de cabeza grande. */
export function buddy({ fur, light, clothes = fur, back, ears, marks, beak = false }: Buddy): Draw {
  return (edge) => ({
    back: back ? back(edge) : rope('M136 170q42 2 34-40', fur, edge),
    ears: ears(edge),
    body: both(rope('M66 130q-18 8-20 26', fur, edge, 14)) + oval(100, 150, 42, 38, clothes, edge, 4),
    front: oval(100, 156, 25, 25, light, edge, 2) + both(oval(74, 186, 20, 11, fur, edge, 4)),
    head:
      oval(100, 74, 50, 44, fur, edge, 4) +
      asleep(100, 66, 21) +
      (beak ? '' : oval(100, 92, 21, 15, light, edge, 2) + oval(100, 85, 7, 5, INK, 'none')),
    marks: marks(edge),
    face: awake(100, 66, 21, beak ? null : 93),
  });
}

export interface Thing {
  color: string;
  /** Contorno del cuerpo. */
  shape: (color: string, edge: string) => string;
  /** Centro de los ojos. */
  eyes: readonly [x: number, y: number];
  back: Part;
  front: Part;
  marks: Part;
  arms?: Part;
}

/** Cosa con cara: el sol, una fresa, un duende… */
export function thing({ color, shape, eyes: [x, y], back, front, marks, arms }: Thing): Draw {
  return (edge) => ({
    back: back(edge),
    ears: arms
      ? arms(edge)
      : both(rope('M52 118q-28 0-32 24', color, edge, 10) + rope('M78 158v26', color, edge, 12)),
    body: shape(color, edge),
    front: front(edge),
    head: asleep(x, y, 20) + [x - 36, x + 36].map((cheek) => dot(cheek, y + 18, 8, '#ff9e8a')).join(''),
    marks: marks(edge),
    face: awake(x, y, 20, y + 20),
  });
}
