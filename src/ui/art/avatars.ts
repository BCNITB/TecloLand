import type { AvatarId } from '../../core/storage';
import { both, box, INK, oval, type Drawing } from './shapes';

export interface Character {
  /** Color de las manos. */
  hand: string;
  body: Drawing;
  /** Sitio de los ojos (desde el centro) y de la boca. */
  face: { eyeX: number; eyeY: number; mouthY: number };
}

const PINK = '#ffb3c1';

/** Dibujos originales de TecloLand. */
export const CHARACTERS: Record<AvatarId, Character> = {
  teclo: {
    hand: '#2f7fd0',
    body: [
      { d: box(12, 18, 76, 74, 16), fill: '#2f7fd0' },
      { d: box(20, 20, 60, 58, 13), fill: '#9fd0ff' },
      ...both((s) => ({ d: oval(50 + s * 21, 60, 5, 3.5), fill: PINK, line: 0 })),
      { d: 'M50 4l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z', fill: '#ffd23f', line: 2 },
    ],
    face: { eyeX: 12, eyeY: 46, mouthY: 62 },
  },
  robot: {
    hand: '#8a97a8',
    body: [
      { d: 'M50 22V10', line: 4 },
      { d: oval(50, 9, 5), fill: '#ff6b6b' },
      ...both((s) => ({ d: box(50 + s * 41 - 5, 42, 10, 20, 4), fill: '#8a97a8' })),
      { d: box(14, 22, 72, 68, 14), fill: '#c9d4e0' },
      { d: box(22, 32, 56, 42, 10), fill: '#e8fbff' },
      { d: box(40, 78, 20, 8, 3), fill: '#ffd23f', line: 2 },
    ],
    face: { eyeX: 13, eyeY: 46, mouthY: 62 },
  },
  hummingbird: {
    hand: '#1fa37a',
    body: [
      { d: 'M50 20q-6-14 6-16q-2 8 4 14z', fill: '#e0487c' },
      { d: oval(50, 55, 35, 36), fill: '#2cc295' },
      { d: 'M22 66q28 34 56 0q-6 25-28 25T22 66z', fill: '#f7fff2' },
      { d: 'M32 78q18 14 36 0q-6 12-18 12T32 78z', fill: '#e0487c', line: 0 },
      { d: 'M45 55h10l-5 14z', fill: '#ffb020', line: 2 },
    ],
    face: { eyeX: 15, eyeY: 46, mouthY: 76 },
  },
  cat: {
    hand: '#f2a65a',
    body: [
      ...both((s) => ({ d: `M${50 + s * 34} 46L${50 + s * 32} 10L${50 + s * 8} 28z`, fill: '#f2a65a' })),
      ...both((s) => ({ d: `M${50 + s * 28} 36L${50 + s * 27} 20L${50 + s * 16} 29z`, fill: PINK, line: 0 })),
      { d: oval(50, 57, 38, 34), fill: '#f2a65a' },
      { d: 'M50 24v10M41 26v7M59 26v7', line: 3 },
      ...both((s) => ({ d: `M${50 + s * 24} 62h${s * 18}M${50 + s * 24} 68l${s * 17} 5`, line: 2 })),
      { d: 'M46 58h8l-4 5z', fill: '#d9536f', line: 2 },
    ],
    face: { eyeX: 15, eyeY: 49, mouthY: 69 },
  },
  dog: {
    hand: '#c98f5a',
    body: [
      { d: oval(50, 55, 35, 36), fill: '#e8c39a' },
      ...both((s) => ({ d: oval(50 + s * 35, 48, 10, 23), fill: '#8a5a33' })),
      { d: oval(50, 68, 20, 16), fill: '#fff4e6', line: 0 },
      { d: oval(50, 59, 7, 5), fill: INK },
    ],
    face: { eyeX: 14, eyeY: 44, mouthY: 71 },
  },
  fox: {
    hand: '#e8702a',
    body: [
      ...both((s) => ({ d: `M${50 + s * 38} 48L${50 + s * 38} 8L${50 + s * 8} 30z`, fill: '#e8702a' })),
      { d: 'M12 44q38-38 76 0q0 22-38 48Q12 66 12 44z', fill: '#e8702a' },
      ...both((s) => ({
        d: `M50 88Q${50 + s * 34} 64 ${50 + s * 35} 50Q${50 + s * 14} 56 50 70z`,
        fill: '#fff4e6',
        line: 0,
      })),
      { d: oval(50, 64, 6, 4.5), fill: INK },
    ],
    face: { eyeX: 15, eyeY: 46, mouthY: 74 },
  },
  panda: {
    hand: '#4a4a57',
    body: [
      ...both((s) => ({ d: oval(50 + s * 29, 26, 13), fill: '#4a4a57' })),
      { d: oval(50, 57, 38, 35), fill: '#ffffff' },
      ...both((s) => ({ d: oval(50 + s * 15, 51, 11, 13), fill: '#8d8d9c', line: 0 })),
      { d: oval(50, 63, 6, 4), fill: INK },
    ],
    face: { eyeX: 15, eyeY: 50, mouthY: 71 },
  },
  frog: {
    hand: '#57a639',
    body: [
      ...both((s) => ({ d: oval(50 + s * 20, 28, 15), fill: '#6cc24a' })),
      { d: oval(50, 61, 40, 31), fill: '#6cc24a' },
      { d: oval(50, 76, 24, 13), fill: '#d8f5c4', line: 0 },
      ...both((s) => ({ d: oval(50 + s * 27, 62, 5, 3.5), fill: PINK, line: 0 })),
    ],
    face: { eyeX: 20, eyeY: 28, mouthY: 64 },
  },
  owl: {
    hand: '#8c6239',
    body: [
      ...both((s) => ({ d: `M${50 + s * 36} 40L${50 + s * 34} 12L${50 + s * 10} 24z`, fill: '#8c6239' })),
      { d: oval(50, 56, 37, 37), fill: '#a87848' },
      { d: oval(50, 76, 22, 15), fill: '#f3ddbd', line: 0 },
      ...both((s) => ({ d: oval(50 + s * 15, 46, 15), fill: '#f3ddbd' })),
      { d: 'M44 56h12l-6 9z', fill: '#ffb020', line: 2 },
    ],
    face: { eyeX: 15, eyeY: 46, mouthY: 74 },
  },
  turtle: {
    hand: '#7cbf5a',
    body: [
      { d: 'M8 72q0-56 42-56t42 56z', fill: '#4f8a3c' },
      { d: 'M28 30l10 12M72 30L62 42M14 56h14M86 56H72', line: 3 },
      { d: oval(50, 60, 29, 32), fill: '#a5d97f' },
      ...both((s) => ({ d: oval(50 + s * 19, 66, 5, 3.5), fill: PINK, line: 0 })),
    ],
    face: { eyeX: 12, eyeY: 52, mouthY: 70 },
  },
  octopus: {
    hand: '#9b5fc0',
    body: [
      ...both((s) => ({
        d: `M${50 + s * 8} 68q${s * 2} 24 ${s * 14} 24q${s * 10} 0 ${s * 4}-10l${s * 8}-14z`,
        fill: '#9b5fc0',
      })),
      ...both((s) => ({
        d: `M${50 + s * 24} 60q${s * 4} 20 ${s * 16} 20q${s * 8}-2 ${s * 2}-10l${s * -4}-16z`,
        fill: '#9b5fc0',
      })),
      { d: 'M14 46q0-38 36-38t36 38q0 34-36 34T14 46z', fill: '#b983d9' },
      { d: oval(30, 26, 4), fill: '#d7b3ec', line: 0 },
      { d: oval(40, 18, 3), fill: '#d7b3ec', line: 0 },
    ],
    face: { eyeX: 14, eyeY: 43, mouthY: 61 },
  },
};
