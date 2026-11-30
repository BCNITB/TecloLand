import type { SvgAsset } from '../shared/assets';
import type { GameLook } from '../types';

const WIDTH = 1024;
export const LAYER_HEIGHT = 256;
export const ROAD_HEIGHT = 128;
export const FANS = 3;
const FAN = { width: 40, height: 64 } as const;
export const FLAG = { width: 48, height: 128 } as const;

function asset(key: string, width: number, height: number, body: string): SvgAsset {
  const open =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"` +
    ' stroke-linejoin="round" stroke-linecap="round">';
  return { key, svg: `${open}${body}</svg>`, width, height };
}

const path = (d: string, fill: string, edge: string, line = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${line}"/>`;

const box = (x: number, y: number, w: number, h: number, fill: string, edge: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}" stroke="${edge}" stroke-width="3"/>`;

const plain = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

/** Cimas cada 256 px: encajan por los lados. */
function mountains(fill: string, snow: string, edge: string) {
  const peaks = [0, 256, 512, 768].map((x, index) => {
    const top = index % 2 === 0 ? 70 : 110;
    return (
      path(`M${x} 270L${x + 128} ${top}L${x + 256} 270z`, fill, edge) +
      path(`M${x + 128} ${top}l28 42-14-8-14 10-14-10-14 8z`, snow, edge, 2)
    );
  });
  return asset('race-mountains', WIDTH, LAYER_HEIGHT, peaks.join(''));
}

const TOWERS = [80, 120, 60, 140, 100, 70, 110, 90] as const;

function city(fill: string, light: string, edge: string) {
  const towers = TOWERS.map((height, index) => {
    const x = index * 128 + 22;
    const top = LAYER_HEIGHT - 30 - height;
    const windows = [0, 1, 2].flatMap((row) =>
      [0, 1].map((column) => box(x + 16 + column * 30, top + 14 + row * 18, 14, 10, light, edge)),
    );
    return box(x, top, 78, height + 40, fill, edge) + windows.slice(0, height > 90 ? 6 : 2).join('');
  });
  return asset('race-city', WIDTH, LAYER_HEIGHT, towers.join(''));
}

function trees(leaf: string, ground: string, edge: string) {
  const all = Array.from({ length: 8 }, (_, index) => {
    const x = index * 128 + 64;
    const top = index % 3 === 0 ? 176 : 190;
    return (
      box(x - 5, top + 20, 10, 60, '#7a5638', edge) +
      path(`M${x} ${top - 26}q34 4 28 34 4 24-28 24t-28-24q-6-30 28-34z`, leaf, edge)
    );
  });
  const grass = path(`M-10 238H${WIDTH + 10}V270H-10z`, ground, edge);
  return asset('race-trees', WIDTH, LAYER_HEIGHT, all.join('') + grass);
}

function road(asphalt: string, edge: string) {
  const dashes = Array.from({ length: 8 }, (_, index) =>
    [34, 70].map((y) => plain(index * 128 + 20, y, 70, 5, '#ffffff')).join(''),
  );
  const ground = plain(0, 0, WIDTH, ROAD_HEIGHT, asphalt) + plain(0, 0, WIDTH, 5, edge);
  return asset('race-road', WIDTH, ROAD_HEIGHT, ground + dashes.join(''));
}

const HATS = ['M10 10h20l-4-8H14z', 'M12 8q8-10 16 0z', 'M8 12l4-10 8 6 8-6 4 10z'] as const;
const SKINS = ['#f2c59b', '#a8703f', '#7a4a2b'] as const;

/** Público con los brazos en alto: cada uno con su gorro. */
function fan(index: number, shirt: string, edge: string) {
  const { width, height } = FAN;
  return asset(
    `race-fan-${index}`,
    width,
    height,
    path('M12 34L4 18M28 34l8-16', 'none', edge, 7) +
      path('M10 64V38q0-8 10-8t10 8v26z', shirt, edge) +
      `<circle cx="20" cy="18" r="10" fill="${SKINS[index] ?? SKINS[0]}" stroke="${edge}" stroke-width="2"/>` +
      path(HATS[index] ?? HATS[0], shirt, edge, 2),
  );
}

/** Meta: cuadros claros y oscuros. */
function finish(edge: string) {
  const { width, height } = FLAG;
  const cell = width / 3;
  const cells = Array.from({ length: 24 }, (_, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    return plain(column * cell, row * cell, cell, cell, (row + column) % 2 === 0 ? '#111111' : '#ffffff');
  });
  const frame = path(`M1 1h${width - 2}v${height - 2}H1z`, 'none', edge, 2);
  return asset('race-finish', width, height, cells.join('') + frame);
}

/** Todos los dibujos del circuito. */
export function raceAssets({ palette, highContrast }: GameLook): SvgAsset[] {
  const { far, mid, near, cloud, edge, sparks } = palette;
  return [
    mountains(far, cloud, edge),
    city(highContrast ? far : mid, cloud, edge),
    trees(near, mid, edge),
    road(highContrast ? '#000000' : '#5d6370', edge),
    finish(edge),
    ...Array.from({ length: FANS }, (_, index) => fan(index, sparks[index] ?? edge, edge)),
  ];
}
