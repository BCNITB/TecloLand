import type { Settings } from '../../core/settings';

export type AgeLevel = Settings['ageLevel'];

const WINDOW = 10;
const MAX_LEVEL = 4;
const UP_ACCURACY = 0.9;
const DOWN_ACCURACY = 0.7;
/** Ritmo con el que se sube, por nivel de edad (ms por tecla). */
const PACE_MS: Readonly<Record<AgeLevel, number>> = { '6-8': 3000, '9-12': 1800 };
const START: Readonly<Record<AgeLevel, number>> = { '6-8': 0, '9-12': 1 };

const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1] ?? Infinity;

export type Difficulty = ReturnType<typeof createDifficulty>;

/** Sube o baja de uno en uno, cada diez teclas, según precisión y ritmo. */
export function createDifficulty(age: AgeLevel) {
  let level = START[age];
  let hits: number[] = [];
  let misses = 0;

  return {
    /** De 0 a 4. */
    get level(): number {
      return level;
    },
    /** Multiplicador suave de velocidad: de 0,8 a 1,4. */
    get speed(): number {
      return 0.8 + (level / MAX_LEVEL) * 0.6;
    },
    /** `ms`: lo que tardó en acertar. */
    hit(ms: number) {
      hits.push(ms);
      if (hits.length + misses < WINDOW) return;
      const accuracy = hits.length / (hits.length + misses);
      if (accuracy >= UP_ACCURACY && median(hits) <= PACE_MS[age]) level = Math.min(MAX_LEVEL, level + 1);
      else if (accuracy < DOWN_ACCURACY) level = Math.max(0, level - 1);
      hits = [];
      misses = 0;
    },
    miss() {
      misses += 1;
    },
  };
}
