export const WORLD = { width: 800, height: 320 } as const;
export const REST_Y = 130;
/** Lo que tarda en irse un globo si se juega con tiempo: muy por encima de lo necesario. */
export const RISE_MS = 20_000;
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
export function balloonY(slot: number, clock: number, risen: number, reducedMotion: boolean): number {
  if (reducedMotion) return REST_Y;
  const bob = Math.sin((clock / BOB_MS) * 2 * Math.PI + slot) * BOB_PX;
  return REST_Y + bob - (slot === 0 ? (risen / RISE_MS) * RISE_PX : 0);
}

/** Tiempo de subida acumulado; `escaped` cuando el globo se ha ido y vuelve otro. */
export function rise(risen: number, delta: number): { risen: number; escaped: boolean } {
  const next = risen + delta;
  return next >= RISE_MS ? { risen: 0, escaped: true } : { risen: next, escaped: false };
}

/** El tamaño de letra baja con los rótulos largos («espacio»). */
export function labelSize(label: string): number {
  return label.length <= 2 ? 96 : Math.max(26, Math.floor(200 / label.length));
}
