import { WAIT_MS } from '../shared';

export const REST_Y = 130;
const RISE_PX = REST_Y + 190; // hasta salir entero por arriba
const BOB_MS = 3000;
const BOB_PX = 8;

/** El globo que toca y los que esperan, de izquierda a derecha. */
export const SLOTS = [
  { x: 180, scale: 1 },
  { x: 420, scale: 0.65 },
  { x: 590, scale: 0.5 },
  { x: 725, scale: 0.4 },
] as const;

/** Altura del globo de un hueco. Con poco movimiento, siempre la misma. */
export function balloonY(slot: number, clock: number, waited: number, reducedMotion: boolean): number {
  if (reducedMotion) return REST_Y;
  const bob = Math.sin((clock / BOB_MS) * 2 * Math.PI + slot) * BOB_PX;
  return REST_Y + bob - (slot === 0 ? (waited / WAIT_MS) * RISE_PX : 0);
}
