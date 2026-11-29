import type { KeyStat, SessionResult } from './types';

/** Una pausa larga (descanso, distracción) no cuenta como ritmo lento. */
export const MAX_GAP_MS = 5000;

export interface Metrics {
  hit(key: string, at: number): void;
  miss(key: string): void;
  result(lessonId: string): SessionResult;
}

export function createMetrics(): Metrics {
  const keys = new Map<string, KeyStat>();
  let lastHit: number | null = null;
  let hits = 0;
  let misses = 0;
  let activeMs = 0;

  function stat(key: string): KeyStat {
    const value = keys.get(key) ?? { hits: 0, misses: 0, totalMs: 0 };
    keys.set(key, value);
    return value;
  }

  return {
    hit(key, at) {
      // El reloj arranca con el primer acierto: escuchar la explicación no cuenta.
      const ms = lastHit === null ? 0 : Math.min(Math.max(at - lastHit, 0), MAX_GAP_MS);
      const value = stat(key);
      lastHit = at;
      activeMs += ms;
      hits += 1;
      value.hits += 1;
      value.totalMs += ms;
    },
    miss(key) {
      misses += 1;
      stat(key).misses += 1;
    },
    result(lessonId) {
      const total = hits + misses;
      return {
        lessonId,
        hits,
        misses,
        accuracy: total === 0 ? 0 : hits / total,
        cpm: activeMs === 0 ? 0 : Math.round(((hits - 1) * 60_000) / activeMs),
        keys: Object.fromEntries([...keys].map(([key, value]) => [key, { ...value }])),
      };
    },
  };
}
