import type { SvgAsset } from '../shared/assets';

const INK = '#2b2b33';

export function asset(key: string, width: number, height: number, body: string): SvgAsset {
  const open =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
    `viewBox="0 0 ${width} ${height}" stroke-linejoin="round" stroke-linecap="round">`;
  return { key, svg: `${open}${body}</svg>`, width, height };
}

export const path = (d: string, fill: string, edge: string, line = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${line}"/>`;

export const dot = (x: number, y: number, r: number, fill: string, edge = 'none', line = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${line}"/>`;

export const oval = (x: number, y: number, rx: number, ry: number, fill: string, edge: string, line = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${edge}" stroke-width="${line}"/>`;

export const at = (x: number, y: number, body: string, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;

/** Ojos y sonrisa. `gap`: de cada ojo al centro. */
export function face(x: number, y: number, gap: number, r = 5): string {
  const eyes = [-gap, gap].map(
    (side) => dot(x + side, y, r + 3, '#ffffff', INK, 2) + dot(x + side, y + 1, r - 1, INK),
  );
  return eyes.join('') + path(`M${x - 7} ${y + r + 7}q7 8 14 0`, 'none', INK);
}
