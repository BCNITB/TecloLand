import type { Character } from './avatars';
import { both, INK, oval, type Shape } from './shapes';

/** `calm`: sin manos; `hello`: saluda; `cheer`: anima; `party`: celebra. */
export type Mood = 'calm' | 'hello' | 'cheer' | 'party';
/** Las de los juegos añaden dos. */
export type Expression = Mood | 'surprise' | 'wink';

/** Altura de las manos: izquierda y derecha. */
export const HANDS = {
  calm: null,
  hello: [72, 24],
  cheer: [50, 50],
  party: [18, 18],
  surprise: [38, 38],
  wink: [72, 72],
} as const satisfies Record<Expression, readonly [number, number] | null>;

const SMILING: readonly Expression[] = ['calm', 'hello', 'wink'];

function openEye(x: number, y: number, size: number): Shape[] {
  return [
    { d: oval(x, y, 7.5 * size, 8.5 * size), fill: '#ffffff', line: 2 },
    { d: oval(x, y + 1, 4.5, 5.5), fill: INK, line: 0 },
    { d: oval(x + 1.5, y - 1.5, 1.6), fill: '#ffffff', line: 0 },
  ];
}

function mouth(y: number, expression: Expression): Shape {
  if (SMILING.includes(expression)) return { d: `M42 ${y}q8 7 16 0` };
  if (expression === 'surprise') return { d: oval(50, y + 2, 6, 7), fill: '#a8324a' };
  return { d: `M40 ${y - 2}h20q-2 12-10 12t-10-12z`, fill: '#a8324a' };
}

/** Ojos y boca, en el lienzo de 100 × 100 del personaje. */
export function face({ face: { eyeX, eyeY, mouthY } }: Character, expression: Expression): Shape[] {
  const closed = (x: number): Shape => ({ d: `M${x - 6} ${eyeY + 2}q6-9 12 0`, line: 4 });
  const size = expression === 'surprise' ? 1.2 : 1;
  const eyes =
    expression === 'party'
      ? both((side) => closed(50 + side * eyeX))
      : [
          ...openEye(50 - eyeX, eyeY, size),
          ...(expression === 'wink' ? [closed(50 + eyeX)] : openEye(50 + eyeX, eyeY, size)),
        ];
  return [...eyes, mouth(mouthY, expression)];
}
