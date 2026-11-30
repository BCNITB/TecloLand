/** Mundo de todos los juegos: la UI reserva esta proporción. */
export const WORLD = { width: 800, height: 320 } as const;
/** Lo que espera una pieza si se juega con tiempo: muy por encima de lo necesario. */
export const WAIT_MS = 20_000;

/** Tiempo de espera acumulado; `expired` cuando la pieza se ha ido y vuelve otra igual. */
export function elapse(waited: number, delta: number): { waited: number; expired: boolean } {
  const next = waited + delta;
  return next >= WAIT_MS ? { waited: 0, expired: true } : { waited: next, expired: false };
}

/** El tamaño de letra baja con los rótulos largos («espacio»). */
export function labelSize(label: string): number {
  return label.length <= 2 ? 96 : Math.max(26, Math.floor(200 / label.length));
}
