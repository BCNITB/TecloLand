export const START_X = 90;
export const FINISH_X = 620;
/** La tortuga amiga: muy por debajo de un ritmo de principiante. */
const FRIEND_MS_PER_KEY = 8000;

/** Sitio en la pista según lo avanzado (de 0 a 1). */
export function trackX(advance: number): number {
  return START_X + Math.min(1, Math.max(0, advance)) * (FINISH_X - START_X);
}

/** Lo que lleva la tortuga, de 0 a 1. */
export function friendAdvance(clock: number, total: number): number {
  return Math.min(1, clock / (total * FRIEND_MS_PER_KEY));
}
