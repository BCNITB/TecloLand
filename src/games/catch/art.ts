import type { SvgAsset } from '../shared/assets';
import type { CatchTheme } from './model';
import { asset, at, dot, face, oval, path } from '../shared/svg';

export const HELPER = { width: 200, height: 130 } as const;
export const STAGES = [0, 1, 2] as const;
const DROP_SIZE = 150;
const CREATURE = { width: 96, height: 80 } as const;
const GOLD = '#ffd23f';

/** Alrededor de la letra asoma la forma: flor, estrella o pez. */
const DROPS: Readonly<Record<CatchTheme, (color: string, edge: string) => string>> = {
  forest: (color, edge) =>
    Array.from({ length: 8 }, (_, index) => {
      const angle = (index / 8) * 2 * Math.PI;
      return dot(75 + Math.cos(angle) * 49, 75 + Math.sin(angle) * 49, 22, color, edge, 4);
    }).join('') + dot(75, 75, 52, color),
  space: (color, edge) => {
    const points = Array.from({ length: 20 }, (_, index) => {
      const angle = (index / 20) * 2 * Math.PI - Math.PI / 2;
      const r = index % 2 === 0 ? 72 : 58;
      return `${(75 + Math.cos(angle) * r).toFixed(1)} ${(75 + Math.sin(angle) * r).toFixed(1)}`;
    });
    return path(`M${points.join('L')}z`, color, edge, 4);
  },
  sea: (color, edge) =>
    path('M120 75l26-34q-4 34 0 68z', color, edge, 4) +
    path('M50 22q30-28 56 4zM54 128q22 26 46-2z', color, edge, 4) +
    oval(72, 75, 68, 62, color, edge, 4),
};

export const dropKey = (color: string) => `catch-drop-${color}`;

type Draw = (edge: string) => string;

const CREATURES: Readonly<Record<CatchTheme, readonly [Draw, Draw]>> = {
  forest: [
    // Búho
    (edge) =>
      path('M24 74V36L18 10l18 10h24l18-10-6 26v38z', '#b98a5a', edge) +
      oval(48, 60, 14, 14, '#f0dcb8', edge, 2) +
      face(48, 34, 12, 6),
    // Mariposa
    (edge) =>
      path('M48 42C24 4 0 20 10 42c-8 24 20 36 38 4z', '#f28ac0', edge) +
      path('M48 42C72 4 96 20 86 42c8 24-20 36-38 4z', '#f28ac0', edge) +
      path('M48 28v34M48 28l-8-12M48 28l8-12', 'none', edge, 4),
  ],
  space: [
    // Platillo
    (edge) =>
      path('M26 44q0-34 22-34t22 34z', '#9fe0c0', edge) +
      face(48, 28, 9, 4) +
      oval(48, 52, 44, 14, '#b8bfe0', edge) +
      [20, 48, 76].map((x) => dot(x, 54, 4, GOLD)).join(''),
    // Cohete
    (edge) =>
      path('M14 40l-12 8v12l14-6z', GOLD, edge) +
      path('M28 22L14 8l-2 24zM28 58L14 72l-2-24z', '#ef5350', edge) +
      path('M12 28h36q32 0 44 12-12 12-44 12H12z', '#f4f4f8', edge) +
      dot(58, 40, 8, '#7fc8ff', edge),
  ],
  sea: [
    // Medusa
    (edge) =>
      path('M26 46q-6 14 2 28M42 46q-6 14 2 30M58 46q-6 14 2 28M70 46q-4 14 2 26', 'none', '#f5b0d8', 5) +
      path('M14 48q0-40 34-40t34 40z', '#f28ac0', edge) +
      face(48, 28, 11, 4),
    // Tortuga
    (edge) =>
      path('M30 54l-16 18 24-8zM62 54l10 20-22-10z', '#8bc98a', edge) +
      oval(82, 38, 13, 11, '#8bc98a', edge) +
      dot(86, 35, 3, edge) +
      path('M12 52q4-40 34-40t34 40z', '#5a9a5f', edge) +
      path('M46 14v36M28 30l36 0', 'none', edge, 2),
  ],
};

const RIMS: Readonly<Record<CatchTheme, readonly [body: string, rim: string]>> = {
  forest: ['#c98f4e', '#e8bd7e'],
  space: ['#8f9bd8', '#cfd6ff'],
  sea: ['#ef7f5a', '#ffb892'],
};

/** Orejas de hoja, antenas o pinzas. */
const PARTS: Readonly<Record<CatchTheme, Draw>> = {
  forest: (edge) => path('M36 44Q14 34 14 8q26 4 32 32zM164 44q22-10 22-36-26 4-32 32z', '#6fb85f', edge),
  space: (edge) =>
    path('M40 42L24 14M160 42l16-28', 'none', edge, 5) +
    dot(22, 12, 9, GOLD, edge) +
    dot(178, 12, 9, GOLD, edge),
  sea: (edge) =>
    path('M36 60Q16 56 20 36M164 60q20-4 16-24', 'none', '#ef7f5a', 9) +
    path(
      'M20 40Q0 30 8 8l14 14L34 8q8 24-14 32zM180 40q20-10 12-32l-14 14-12-14q-8 24 14 32z',
      '#ef7f5a',
      edge,
    ),
};

const WINGS = 'M0 0Q-34-32-50-8q-2 10 8 14-6 12 8 14 4 10 34 0z';

/** Cesta con cara. Al crecer gana alas y, después, borde dorado y estrella. */
function helper(theme: CatchTheme, stage: number, edge: string): string {
  const [body, rim] = RIMS[theme];
  const wings = path(WINGS, '#ffffff', edge);
  return [
    stage >= 1 ? at(50, 78, wings, 0.95) + at(150, 78, `<g transform="scale(-1 1)">${wings}</g>`, 0.95) : '',
    PARTS[theme](edge),
    oval(76, 120, 16, 8, body, edge),
    oval(124, 120, 16, 8, body, edge),
    path('M36 46h128q-2 72-40 72H76q-38 0-40-72z', body, edge, 4),
    `<rect x="28" y="36" width="144" height="18" rx="9" fill="${stage >= 2 ? GOLD : rim}" stroke="${edge}" stroke-width="4"/>`,
    face(100, 72, 20, 8),
    stage >= 2 ? at(100, 112, path('M0-12l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', GOLD, edge, 2)) : '',
  ].join('');
}

export const helperKey = (stage: number) => `catch-helper-${stage}`;
export const creatureKey = (index: number) => `catch-creature-${index}`;

export function helperSvg(theme: CatchTheme, stage: number, edge: string): string {
  return asset('', HELPER.width, HELPER.height, helper(theme, stage, edge)).svg;
}

export const dropSvg = (theme: CatchTheme, color: string, edge: string) =>
  asset('', DROP_SIZE, DROP_SIZE, DROPS[theme](color, edge)).svg;

/** Piezas del escenario elegido. `colors`: los de los dedos de la lección. */
export function pieceAssets(theme: CatchTheme, colors: readonly string[], edge: string): SvgAsset[] {
  return [
    ...colors.map((color) => asset(dropKey(color), DROP_SIZE, DROP_SIZE, DROPS[theme](color, edge))),
    ...STAGES.map((stage) =>
      asset(helperKey(stage), HELPER.width, HELPER.height, helper(theme, stage, edge)),
    ),
    ...CREATURES[theme].map((draw, index) =>
      asset(creatureKey(index), CREATURE.width, CREATURE.height, draw(edge)),
    ),
  ];
}
