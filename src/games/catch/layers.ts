import type { SvgAsset } from '../shared/assets';
import type { GamePalette } from '../types';
import type { CatchTheme } from './model';
import { asset, at, dot, path } from '../shared/svg';

/** Potencias de dos: las capas se repiten por los lados. */
const WIDTH = 1024;
export const LAYER_HEIGHT = 256;

export interface ThemeColors {
  sky: string;
  /** Lo que pasa despacio por el cielo: nubes, estrellas o burbujas. */
  drift: string;
  far: string;
  near: string;
  detail: string;
  edge: string;
}

/** El espacio y el mar son oscuros con cualquier tema; el alto contraste manda siempre. */
export function colorsFor(theme: CatchTheme, palette: GamePalette, highContrast: boolean): ThemeColors {
  const { sky, cloud, mid, near, edge, sparks } = palette;
  const [red = edge, yellow = edge] = sparks;
  if (highContrast || theme === 'forest') return { sky, drift: cloud, far: mid, near, detail: red, edge };
  return theme === 'space'
    ? { sky: '#1b1f4b', drift: yellow, far: '#4a4694', near: '#7a68b8', detail: '#57498f', edge: '#e4e8ff' }
    : {
        sky: '#0f5f94',
        drift: '#8fd3f0',
        far: '#167a86',
        near: '#d9bd84',
        detail: '#e8707a',
        edge: '#08263a',
      };
}

/** Suelo: un número entero de ondas, para que encaje por los lados. */
function waves(top: number, swing: number, count: number): string {
  const points = Array.from({ length: 67 }, (_, index) => {
    const x = (index - 1) * 16;
    return `${x} ${(top + swing * Math.sin((x / WIDTH) * count * 2 * Math.PI)).toFixed(1)}`;
  });
  return `M${points.join('L')}V${LAYER_HEIGHT + 20}H-16z`;
}

const layer = (name: string, body: string) => asset(`catch-${name}`, WIDTH, LAYER_HEIGHT, body);
const spread = (xs: readonly number[], draw: (x: number, index: number) => string) => xs.map(draw).join('');

const CLOUD = 'M0 0h130a30 30 0 0 0 0-60a45 45 0 0 0-85-12a36 36 0 0 0-45 72z';
const STAR = 'M0-9l3 6 6 1-5 4 2 7-6-4-6 4 2-7-5-4 6-1z';

function forest({ drift, far, near, detail, edge }: ThemeColors): SvgAsset[] {
  const tree = (x: number, index: number) => {
    const top = 70 + (index % 3) * 26;
    return (
      path(`M${x - 10} 250V${top + 60}h20v190z`, '#8a5a3c', edge) +
      path(
        `M${x} ${top - 40}c44 0 62 34 46 62 14 34-20 54-46 46-26 8-60-12-46-46-16-28 2-62 46-62z`,
        far,
        edge,
      )
    );
  };
  const mushroom = (x: number) =>
    path(`M${x - 8} 214v-20h16v20z`, '#fff4e0', edge, 2) +
    path(`M${x - 24} 196q0-28 24-28t24 28z`, detail, edge, 2) +
    dot(x - 9, 186, 4, '#ffffff') +
    dot(x + 9, 183, 4, '#ffffff');
  return [
    layer(
      'drift',
      spread([60, 420, 760], (x, i) => at(x, 90 + (i % 2) * 30, path(CLOUD, drift, edge), 0.55)),
    ),
    layer('far', spread([70, 215, 340, 490, 610, 760, 890], tree)),
    layer('near', path(waves(206, 10, 3), near, edge) + spread([140, 430, 700, 960], mushroom)),
  ];
}

function space({ drift, far, near, detail, edge }: ThemeColors): SvgAsset[] {
  const stars = Array.from({ length: 26 }, (_, i) =>
    at(30 + ((i * 397) % 964), 20 + ((i * 89) % 200), path(STAR, drift, 'none'), 0.4 + (i % 3) * 0.25),
  );
  const crater = (x: number, index: number) =>
    `<ellipse cx="${x}" cy="${226 + (index % 2) * 14}" rx="26" ry="8" fill="${detail}" stroke="${edge}" stroke-width="2"/>`;
  const planet =
    dot(0, 0, 34, '#ef8f6a', edge) + path('M-58 12q58 26 116-24M-58 12q-6-12 26-20', 'none', edge, 5);
  const peaks = spread([0, 256, 512, 768], (x, i) =>
    path(`M${x} 270L${x + 70} ${i % 2 ? 150 : 120}l36 30 40-${i % 2 ? 10 : 34} 110 144z`, far, edge),
  );
  return [
    layer('drift', stars.join('')),
    layer('far', peaks + at(350, 80, planet) + at(860, 60, planet, 0.6)),
    layer('near', path(waves(206, 8, 2), near, edge) + spread([90, 300, 540, 720, 930], crater)),
  ];
}

function sea({ drift, far, near, detail, edge }: ThemeColors): SvgAsset[] {
  const bubbles = Array.from({ length: 18 }, (_, i) =>
    dot(30 + ((i * 397) % 964), 20 + ((i * 89) % 200), 4 + (i % 3) * 4, 'none', drift, 2),
  );
  const rock = (x: number, index: number) => {
    const top = 120 + (index % 3) * 24;
    return path(`M${x} 260q4-${240 - top} 60-${250 - top}q30-20 60 14t40 ${236 - top}z`, far, edge);
  };
  const coral = (x: number) =>
    path(`M${x} 222v-44M${x} 204q-22-4-20-32M${x} 196q20-4 18-30`, 'none', detail, 10);
  const weed = (x: number) => path(`M${x} 224q-16-22 0-40t0-40`, 'none', '#3fae6b', 8);
  return [
    layer('drift', bubbles.join('')),
    layer('far', spread([10, 230, 420, 640, 830], rock)),
    layer(
      'near',
      spread([60, 360, 640, 880], weed) + spread([200, 520, 780], coral) + path(waves(212, 8, 3), near, edge),
    ),
  ];
}

const DRAW: Readonly<Record<CatchTheme, (colors: ThemeColors) => SvgAsset[]>> = { forest, space, sea };

export const layerAssets = (theme: CatchTheme, colors: ThemeColors) => DRAW[theme](colors);
