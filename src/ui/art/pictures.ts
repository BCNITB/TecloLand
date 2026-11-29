import type { CollectibleId } from '../../core/rewards/rewards';
import type { GameId } from '../../games/loader';
import { both, box, INK, oval, type Drawing } from './shapes';

const YELLOW = '#ffd23f';
const RED = '#ef5350';
const BLUE = '#5aa9f0';
const GREEN = '#5fbf6b';
const CREAM = '#fff4e6';

export const STAR: Drawing = [
  { d: 'M50 8l12 27 30 3-22 20 6 30-26-15-26 15 6-30L8 38l30-3z', fill: YELLOW, line: 4 },
];

const PETALS = [0, 60, 120, 180, 240, 300].map((degrees) => {
  const angle = (degrees * Math.PI) / 180;
  return {
    d: oval(50 + Math.round(20 * Math.cos(angle)), 38 + Math.round(20 * Math.sin(angle)), 13),
    fill: '#ff8fb1',
  };
});

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315].map((degrees) => {
  const angle = (degrees * Math.PI) / 180;
  const at = (r: number) => `${Math.round(50 + r * Math.cos(angle))} ${Math.round(50 + r * Math.sin(angle))}`;
  return { d: `M${at(34)}L${at(45)}`, line: 6 };
});

const BALLOON: Drawing = [
  { d: 'M50 70q-8 12 0 24', line: 3 },
  { d: 'M44 72h12l-6-8z', fill: '#c62828' },
  { d: oval(50, 38, 28, 31), fill: RED },
  { d: oval(40, 27, 5, 8), fill: '#ffb3b3', line: 0 },
];

export const STICKERS: Record<CollectibleId, Drawing> = {
  sun: [...RAYS, { d: oval(50, 50, 26), fill: YELLOW }],
  flower: [
    { d: 'M50 50v42', line: 5 },
    { d: 'M50 80q18-2 22-18q-18 0-22 18z', fill: GREEN },
    ...PETALS,
    { d: oval(50, 38, 11), fill: YELLOW },
  ],
  butterfly: [
    ...both((s) => ({ d: `M50 46Q${50 + s * 20} 6 ${50 + s * 42} 22Q${50 + s * 44} 48 50 54z`, fill: BLUE })),
    ...both((s) => ({
      d: `M50 54Q${50 + s * 40} 52 ${50 + s * 32} 80Q${50 + s * 12} 88 50 60z`,
      fill: '#b983d9',
    })),
    ...both((s) => ({ d: `M50 32q${s * 2}-14 ${s * 12}-18`, line: 3 })),
    { d: oval(50, 54, 5, 24), fill: INK },
  ],
  kite: [
    { d: 'M50 70q-16 8-4 16t-6 10', line: 3 },
    { d: 'M50 6l26 30-26 36-26-36z', fill: RED },
    { d: 'M50 6l26 30H50z', fill: YELLOW },
    { d: 'M50 36v36L24 36z', fill: BLUE },
  ],
  rainbow: [
    { d: 'M8 74a42 42 0 0 1 84 0H76a26 26 0 0 0-52 0z', fill: RED },
    { d: 'M13 74a37 37 0 0 1 74 0H76a26 26 0 0 0-52 0z', fill: YELLOW, line: 0 },
    { d: 'M18 74a32 32 0 0 1 64 0h-6a26 26 0 0 0-52 0z', fill: BLUE, line: 0 },
    ...both((s) => ({ d: oval(50 + s * 32, 76, 16, 10), fill: CREAM })),
  ],
  boat: [
    { d: 'M48 8v58', line: 5 },
    { d: 'M52 12q34 22 30 48H52z', fill: CREAM },
    { d: 'M44 24L18 60h26z', fill: YELLOW },
    { d: 'M10 66h80q-6 24-22 24H32Q16 90 10 66z', fill: RED },
  ],
  train: [
    { d: box(52, 22, 34, 46, 5), fill: RED },
    { d: box(60, 30, 18, 16, 3), fill: '#cdeaff' },
    { d: box(14, 42, 42, 28, 6), fill: BLUE },
    { d: 'M22 42l-3-18h18l-3 18z', fill: YELLOW },
    ...[28, 50, 74].map((x) => ({ d: oval(x, 78, 10), fill: '#9aa7b8' })),
  ],
  guitar: [
    { d: box(46, 4, 8, 46, 2), fill: '#8a5a33' },
    { d: box(42, 2, 16, 12, 3), fill: '#5f3a1e' },
    { d: 'M50 36q20 0 18 14q-2 8 6 14q6 28-24 28T26 64q8-6 6-14q-2-14 18-14z', fill: '#f2a65a' },
    { d: oval(50, 60, 9), fill: INK },
    { d: 'M40 80h20', line: 4 },
  ],
  dolphin: [
    {
      d: 'M6 66Q10 20 56 20q10-12 20-12q-4 8 0 16q16 12 18 30q-14-8-26-8q-30 0-44 24q0 12-8 18q0-12-10-22z',
      fill: BLUE,
    },
    { d: 'M44 48q-6 18-20 22q-2-14 6-22z', fill: '#3d87cc' },
    { d: oval(72, 36, 3), fill: INK, line: 0 },
  ],
  balloon: BALLOON,
  rocket: [
    { d: 'M38 74q12 34 24 0z', fill: YELLOW },
    ...both((s) => ({ d: `M${50 + s * 16} 50l${s * 18} 22v10l${s * -20}-8z`, fill: RED })),
    { d: 'M50 4q24 24 16 70H34Q26 28 50 4z', fill: CREAM },
    { d: oval(50, 40, 9), fill: BLUE },
  ],
  planet: [
    { d: oval(50, 50, 29), fill: '#f2a65a' },
    { d: 'M24 42q26 8 52 0M24 60q26 8 52 0', line: 3 },
    {
      d: 'M24 38Q0 60 10 66q12 6 48-12t32-28q-4-8-22 2q18-2 14 4q-6 8-28 18T18 58q-2-4 6-20z',
      fill: '#b983d9',
    },
  ],
};

export const GAME_PICTURES: Record<GameId, Drawing> = {
  balloons: BALLOON,
  race: [
    { d: 'M6 72V54q0-6 8-8l14-4 12-18q2-4 8-4h20q6 0 9 6l8 18q9 2 9 10v18z', fill: RED },
    { d: 'M38 42l10-14h8v14zM62 42V28h6q3 0 4 3l5 11z', fill: '#cdeaff' },
    ...[28, 74].map((x) => ({ d: oval(x, 74, 13), fill: '#4a4a57' })),
    ...[28, 74].map((x) => ({ d: oval(x, 74, 5), fill: CREAM, line: 0 })),
  ],
  catch: [
    { d: box(36, 6, 28, 28, 6), fill: '#9fd0ff' },
    { d: 'M43 28l7-17 7 17M45 23h10', line: 4 },
    { d: 'M10 52h80l-10 40H20z', fill: '#f2a65a' },
    { d: 'M18 64h64M22 78h56M36 54l4 36M64 54l-4 36', line: 3 },
    { d: box(6, 46, 88, 10, 5), fill: '#c98f5a' },
  ],
  magicWords: [
    { d: 'M14 92l38-46', line: 14 },
    { d: 'M44 56l8-10', line: 8 },
    { d: 'M64 8l7 17 19 2-14 13 4 19-16-10-16 10 4-19-14-13 19-2z', fill: YELLOW },
    { d: 'M24 22v12M18 28h12M84 72v12M78 78h12', line: 4 },
  ],
};
