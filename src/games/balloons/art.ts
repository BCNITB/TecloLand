import type { SvgAsset } from '../shared/assets';
import type { GamePalette } from '../types';
import { BALLOON, GOLD_SHAPE, SHAPES, type BalloonShape } from './model';

const INK = '#2b2b33';
const WIDTH = 1024;
const HEIGHT = 256;
/** Aire alrededor del globo para el borde. */
const PAD = 5;

function asset(key: string, width: number, height: number, body: string): SvgAsset {
  const open =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"` +
    ` viewBox="0 0 ${width} ${height}"` +
    ' stroke-linejoin="round" stroke-linecap="round">';
  return { key, svg: `${open}${body}</svg>`, width, height };
}

const path = (d: string, fill: string, stroke: string, line = 4) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;

const circle = (x: number, y: number, r: number, fill: string, stroke = 'none', line = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;

const BODIES: Readonly<Record<BalloonShape, string>> = {
  round: 'M85 5a80 90 0 0 1 80 88c0 52-42 90-80 90S5 145 5 93A80 90 0 0 1 85 5z',
  oval: 'M85 5c50 0 72 44 72 88s-34 90-72 90-72-46-72-90S35 5 85 5z',
  heart: 'M85 32C98-4 165-4 165 62c0 58-52 88-80 121C57 150 5 120 5 62 5-4 72-4 85 32z',
  bear: 'M32 56A24 24 0 1 1 64 24q21-6 42 0a24 24 0 1 1 32 32c16 14 27 30 27 48 0 44-40 79-80 79S5 148 5 104c0-18 11-34 27-48z',
  star: 'M85 5l24 42 54 2-22 44 24 48-48 8-32 34-32-34-48-8 24-48L7 49l54-2z',
};

export const balloonKey = (shape: BalloonShape, color: string) => `balloon-${shape}-${color}`;

function balloon(shape: BalloonShape, color: string, edge: string): SvgAsset {
  const { width, height } = BALLOON;
  const body = [
    path(`M85 178l-13 ${height - 178 - PAD}h26z`, color, edge),
    path(BODIES[shape], color, edge, 5),
    '<ellipse cx="50" cy="52" rx="10" ry="18" fill="#fff" fill-opacity=".55" transform="rotate(25 50 52)"/>',
  ];
  return asset(balloonKey(shape, color), width, height, body.join(''));
}

export const balloonSvg = (shape: BalloonShape, color: string, edge: string) =>
  balloon(shape, color, edge).svg;

function sun(fill: string): SvgAsset {
  const rays = Array.from({ length: 12 }, (_, index) => {
    const angle = (index / 12) * 2 * Math.PI;
    const at = (r: number) =>
      `${(60 + Math.cos(angle) * r).toFixed(1)} ${(60 + Math.sin(angle) * r).toFixed(1)}`;
    return path(`M${at(46)}L${at(56)}`, 'none', fill, 6);
  });
  const disc = circle(60, 60, 38, fill, INK, 2);
  const face = circle(47, 54, 4, INK) + circle(73, 54, 4, INK) + path('M44 66q16 16 32 0', 'none', INK);
  return asset('sun', 120, 120, rays.join('') + disc + face);
}

function bird(color: string, edge: string): SvgAsset {
  const body = [
    path('M6 24l14 4-12 8z', color, edge, 3),
    path('M14 30c2-16 40-18 44 0 2 14-40 18-44 0z', color, edge, 3),
    path('M57 27l10 4-10 4z', '#ffb84d', edge, 2),
    circle(50, 26, 3, INK),
  ];
  return asset('bird', 72, 48, body.join(''));
}

const wing = (color: string, edge: string) =>
  asset('wing', 32, 32, path('M4 4C28 2 30 24 24 29 12 28 6 18 4 4z', color, edge, 3));

function butterfly(color: string, edge: string): SvgAsset {
  const wings = ['M24 24C10 2-2 10 5 24c-5 12 8 20 19 4z', 'M24 24C38 2 50 10 43 24c5 12-8 20-19 4z'];
  const body = wings.map((d) => path(d, color, edge, 2)).join('');
  return asset('butterfly', 48, 48, `${body}${path('M24 18v16M24 18l-5-8M24 18l5-8', 'none', edge, 3)}`);
}

type Spot = readonly [x: number, y: number, size: number];

function clouds(key: string, spots: readonly Spot[], { cloud, edge }: GamePalette) {
  const d = 'M0 0h130a30 30 0 0 0 0-60a45 45 0 0 0-85-12a36 36 0 0 0-45 72z';
  const puffs = spots.map(
    ([x, y, size]) => `<g transform="translate(${x} ${y}) scale(${size})">${path(d, cloud, edge, 3)}</g>`,
  );
  return asset(key, WIDTH, HEIGHT, puffs.join(''));
}

/** Prado: un número entero de ondas, para que encaje por los lados. */
function meadow({ mid, edge }: GamePalette): SvgAsset {
  const points = Array.from({ length: 67 }, (_, index) => {
    const x = (index - 1) * 16;
    return `${x} ${(60 + 18 * Math.sin((x / WIDTH) * 6 * Math.PI)).toFixed(1)}`;
  });
  return asset('meadow', WIDTH, HEIGHT, path(`M${points.join('L')}V${HEIGHT + 20}H-16z`, mid, edge));
}

// prettier-ignore
const FAR: readonly Spot[] = [[60, 80, 0.5], [420, 60, 0.6], [760, 110, 0.5]];
const NEAR: readonly Spot[] = [
  [180, 120, 0.9],
  [640, 150, 1],
];

/** Todos los dibujos del juego. `colors`: los de los dedos de la lección. */
export function balloonAssets(palette: GamePalette, colors: readonly string[], gold: string): SvgAsset[] {
  const { edge, sparks } = palette;
  const [red = edge, yellow = edge, blue = edge] = sparks;
  return [
    clouds('clouds-far', FAR, palette),
    clouds('clouds-near', NEAR, palette),
    meadow(palette),
    sun(yellow),
    bird(blue, edge),
    wing(blue, edge),
    butterfly(red, edge),
    ...SHAPES.filter((shape) => shape !== GOLD_SHAPE).flatMap((shape) =>
      colors.map((color) => balloon(shape, color, edge)),
    ),
    balloon(GOLD_SHAPE, gold, edge),
  ];
}
