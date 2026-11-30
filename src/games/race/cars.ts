import type { CarId } from '../../core/rewards/cars';
import type { SvgAsset } from '../shared/assets';
import type { RivalId } from './model';

/** Tamaño del dibujo de un coche; mira a la derecha. */
export const CAR = { width: 124, height: 72 } as const;
export const WHEELS = { x: [32, 94], y: 56, radius: 13 } as const;

export type Vehicle = CarId | RivalId;

const GLASS = '#dff3ff';

interface Paint {
  fill: string;
  body: string;
  /** Adornos: cada coche se distingue también sin color. */
  extra: (edge: string) => string;
}

const shape = (d: string, fill: string, edge: string, line = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="${line}"/>`;

const dot = (x: number, y: number, r: number, fill: string, edge: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="2"/>`;

const OWN = 'M6 56V42q0-8 10-9l18-3Q44 12 60 12q18 0 28 18l22 4q10 2 10 12v10z';
const WINDOW = (edge: string) => shape('M42 30q8-12 19-12 12 0 18 12z', GLASS, edge);
// prettier-ignore
const PETALS = [[0, -7], [7, -2], [4, 6], [-4, 6], [-7, -2]] as const;

const PAINTS: Readonly<Record<Vehicle, Paint>> = {
  classic: { fill: '#e53935', body: OWN, extra: WINDOW },
  stripes: {
    fill: '#1e88e5',
    body: OWN,
    extra: (edge) => WINDOW(edge) + shape('M14 40h104M14 46h105', 'none', '#ffffff', 3),
  },
  lightning: {
    fill: '#fbc02d',
    body: OWN,
    extra: (edge) => WINDOW(edge) + shape('M70 34l-18 10h10l-8 10 20-12H64z', '#ffffff', edge, 2),
  },
  flower: {
    fill: '#8e5bd0',
    body: OWN,
    extra: (edge) =>
      WINDOW(edge) +
      PETALS.map(([x, y]) => dot(62 + x, 43 + y, 4.5, '#ffd1e8', edge)).join('') +
      dot(62, 43, 4, '#ffd23f', edge),
  },
  star: {
    fill: '#2e9e6b',
    body: OWN,
    extra: (edge) => WINDOW(edge) + shape('M62 33l4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z', '#ffd23f', edge, 2),
  },
  rocket: {
    fill: '#f4f4f8',
    body: 'M8 56V36l22-4Q44 14 62 14q30 0 58 32v10z',
    extra: (edge) =>
      shape('M8 40V14l22 18z', '#e53935', edge) +
      dot(58, 30, 8, GLASS, edge) +
      dot(80, 33, 6, GLASS, edge) +
      shape('M106 38q8 5 14 12h-20z', '#e53935', edge, 2),
  },
  hare: {
    fill: '#ff8a3d',
    body: 'M4 56V44l24-8q16-8 34-8 24 0 34 8l20 6q6 3 6 14z',
    extra: (edge) =>
      shape('M50 30Q36 4 46 2q10 2 12 26zM60 29Q56 2 66 3q8 5 2 26z', '#ffd9bf', edge, 2) +
      shape('M66 30q14 0 24 7H68z', GLASS, edge, 2),
  },
  owl: {
    fill: '#4db6ac',
    body: 'M6 56V20q0-8 8-8h76q8 0 12 8l8 16q10 2 10 12v8z',
    extra: (edge) =>
      [48, 76].map((x) => dot(x, 28, 11, '#ffffff', edge) + dot(x + 2, 28, 4, edge, edge)).join('') +
      shape('M60 36h6l-3 7z', '#ffd23f', edge, 2),
  },
  turtle: {
    fill: '#7cb342',
    body: 'M6 56q0-42 48-42t50 34h8q8 0 8 8z',
    extra: (edge) =>
      shape('M54 15v40M24 24l14 16M84 24L72 40M10 42h92', 'none', edge, 2) + dot(106, 46, 4, '#ffffff', edge),
  },
};

const svg = (width: number, height: number, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
  `viewBox="0 0 ${width} ${height}" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;

function wheel(cx: number, cy: number, edge: string): string {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${WHEELS.radius - 2}" fill="#33343c" stroke="${edge}" stroke-width="3"/>` +
    `<path d="M${cx - 6} ${cy}h12M${cx} ${cy - 6}v12" stroke="#ffffff" stroke-width="3"/>`
  );
}

function bodyOf(id: Vehicle, edge: string): string {
  const { fill, body, extra } = PAINTS[id];
  return shape(body, fill, edge) + extra(edge);
}

/** Coche entero, para la interfaz. */
export function carSvg(id: Vehicle, edge: string): string {
  const wheels = WHEELS.x.map((x) => wheel(x, WHEELS.y, edge)).join('');
  return svg(CAR.width, CAR.height, bodyOf(id, edge) + wheels);
}

export const carKey = (id: Vehicle) => `car-${id}`;
export const WHEEL_KEY = 'wheel';

/** Para el juego, las ruedas van aparte: giran. */
export function carAssets(ids: readonly Vehicle[], edge: string): SvgAsset[] {
  const { radius } = WHEELS;
  const size = radius * 2;
  return [
    ...ids.map((id) => ({ key: carKey(id), svg: svg(CAR.width, CAR.height, bodyOf(id, edge)), ...CAR })),
    { key: WHEEL_KEY, svg: svg(size, size, wheel(radius, radius, edge)), width: size, height: size },
  ];
}
