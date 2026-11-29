import { WAIT_MS } from '../shared';

export const BASKET_Y = 280;
export const NEXT_Y = 50;
const REST_Y = 110;
const BOTTOM_Y = 215; // justo encima de la cesta
const COLUMNS = [200, 520, 330, 650, 120, 430, 620] as const;
const BOB_MS = 3000;
const BOB_PX = 6;

/** Columna de cada letra: dos seguidas nunca comparten sitio. */
export function columnX(index: number): number {
  return COLUMNS[index % COLUMNS.length] ?? COLUMNS[0];
}

/** Altura de la letra que toca. Con poco movimiento, siempre la misma. */
export function letterY(clock: number, waited: number, reducedMotion: boolean): number {
  if (reducedMotion) return REST_Y;
  const bob = Math.sin((clock / BOB_MS) * 2 * Math.PI) * BOB_PX;
  return REST_Y + bob + (waited / WAIT_MS) * (BOTTOM_Y - REST_Y);
}
