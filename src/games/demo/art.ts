import type { SvgAsset } from '../shared/assets';
import type { GamePalette } from '../types';

const WIDTH = 1024;
const HEIGHT = 256;
const STEP = 16;

function layer(key: string, body: string): SvgAsset {
  return {
    key,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">${body}</svg>`,
    width: WIDTH,
    height: HEIGHT,
  };
}

/** Colinas: un número entero de ondas, para que encajen por los lados. */
function hills(key: string, top: number, size: number, waves: number, fill: string, edge: string) {
  const points = Array.from({ length: WIDTH / STEP + 3 }, (_, index) => {
    const x = (index - 1) * STEP;
    const y = top + size * Math.sin((x / WIDTH) * waves * 2 * Math.PI);
    return `${x} ${y.toFixed(1)}`;
  });
  const d = `M${points.join('L')}V${HEIGHT + 20}H${-STEP}z`;
  return layer(key, `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="4"/>`);
}

function clouds({ cloud, edge }: GamePalette) {
  const puffs = [140, 430, 800].map((x, index) => {
    const d = `M${x} ${90 + index * 25}h130a30 30 0 0 0 0-60a45 45 0 0 0-85-12a36 36 0 0 0-45 72z`;
    return `<path d="${d}" fill="${cloud}" stroke="${edge}" stroke-width="3"/>`;
  });
  return layer('clouds', puffs.join(''));
}

export function demoAssets(palette: GamePalette): SvgAsset[] {
  const { far, mid, near, edge } = palette;
  return [
    clouds(palette),
    hills('far', 90, 50, 2, far, edge),
    hills('mid', 130, 35, 3, mid, edge),
    hills('near', 190, 14, 4, near, edge),
  ];
}
