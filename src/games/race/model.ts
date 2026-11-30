import type { AgeLevel } from '../shared/difficulty';

/** Rivales: la liebre sale fuerte, el búho va parejo y la tortuga acaba fuerte. */
export const RIVALS = ['hare', 'owl', 'turtle'] as const;
export type RivalId = (typeof RIVALS)[number];
export const RACERS = RIVALS.length + 1;

/** Puestos con trofeo. */
export type Podium = 1 | 2 | 3;
export const podiumOf = (place: number): Podium => (place <= 1 ? 1 : place === 2 ? 2 : 3);

export const STREAK = 5;
const MAX_GEAR = 5;
const HITS_PER_GEAR = 3;

/** Ventaja o retraso máximo de un rival, en partes de carrera. */
const SPREAD = 0.06;
/** El pelotón se abre poco a poco al salir. */
const OPENING = 6;
const FORM_UP = 0.15;
const FORM_DOWN = 0.85;
/** Lo que cuentan los aciertos y los fallos en la distancia con los rivales. */
const EFFORT = 0.8;
/** Por debajo no baja: así un rival, como poco, llega siempre detrás. */
const MIN_EFFORT = -0.7;
/** Con tiempo, un acierto más lento que esto ayuda menos. */
const SLOW_MS: Readonly<Record<AgeLevel, number>> = { '6-8': 6000, '9-12': 4000 };
const HARDER: Readonly<Record<AgeLevel, number>> = { '6-8': 0, '9-12': 0.1 };

/** Carácter de cada rival: distancia con el niño a lo largo de la carrera. */
const PACE: Readonly<Record<RivalId, (done: number, harder: number) => number>> = {
  hare: (done) => 0.9 - 1.5 * done,
  owl: (done) => 0.35 * Math.sin(3 * Math.PI * done),
  turtle: (done, harder) => -0.8 + (1.4 + harder) * done,
};

/** Lo que ve la escena. Los avances van de 0 a 1; un rival puede pasar de 1. */
export interface RaceState {
  readonly progress: number;
  readonly rivals: readonly number[];
  /** De 1 a 4; en la meta, de 1 a 3. */
  readonly place: number;
  readonly streak: number;
  /** De 1 a 5. */
  readonly gear: number;
}

export interface Race extends RaceState {
  /** `ms`: lo que tardó, solo si se juega con tiempo. */
  hit(ms?: number): void;
  miss(): void;
}

/**
 * Carrera reñida: los rivales siguen el ritmo del niño y la distancia depende de cómo juega.
 * Sin Phaser ni reloj: si el dibujo falla, el puesto se sabe igual.
 */
export function createRace(total: number, age: AgeLevel): Race {
  let done = 0;
  let form = 0.5;
  let streak = 0;
  let rivals: number[] = RIVALS.map(() => 0);

  function follow() {
    const progress = done / total;
    const effort = Math.max(MIN_EFFORT, (form - 0.5) * 2);
    const opening = Math.min(1, progress * OPENING);
    rivals = RIVALS.map((id, index) => {
      const gap = PACE[id](progress, HARDER[age]) - effort * EFFORT;
      // Nadie va marcha atrás.
      return Math.max(rivals[index] ?? 0, progress + SPREAD * opening * gap);
    });
  }

  return {
    get progress() {
      return done / total;
    },
    get rivals() {
      return rivals;
    },
    get place() {
      const ahead = rivals.filter((rival) => rival > done / total).length;
      return 1 + (done < total ? ahead : Math.min(ahead, RIVALS.length - 1));
    },
    get streak() {
      return streak;
    },
    get gear() {
      return Math.min(MAX_GEAR, 1 + Math.floor(streak / HITS_PER_GEAR));
    },
    hit(ms = 0) {
      if (done >= total) return;
      done += 1;
      streak += 1;
      form += ((ms > SLOW_MS[age] ? 0.5 : 1) - form) * FORM_UP;
      follow();
    },
    miss() {
      streak = 0;
      form *= FORM_DOWN;
      follow();
    },
  };
}

/** Distancia extra de los rivales mientras el niño piensa (solo con tiempo): se paran a esperar. */
export function leadFor(waited: number): number {
  return 0.03 * Math.min(1, waited / 10_000);
}

/** Velocidad: impulso por acierto, que se pierde solo. */
const IMPULSE = 280; // px/s
const HALF_MS = 400;
export const MAX_SPEED = 900;

export const boost = (speed: number, gear: number) =>
  Math.min(MAX_SPEED, speed + IMPULSE * (1 + (gear - 1) * 0.15));

export const coast = (speed: number, delta: number) => speed * 0.5 ** (delta / HALF_MS);

/** Sitio del mundo en la pantalla, con el coche del niño como referencia. */
export const CAR_X = 300;
const GAP_PX = 2200;
const KEY_PX = 160;

export const rivalX = (rival: number, progress: number) =>
  Math.min(740, Math.max(60, CAR_X + (rival - progress) * GAP_PX));

/** La meta se ve venir en las últimas teclas. */
export const finishX = (left: number) => CAR_X + 60 + left * KEY_PX;

/** Semáforo: 3, 2, 1 y, al acabar, 0 (verde). */
export const COUNT_MS = 800;
export const lightsAt = (elapsed: number) => Math.max(0, 3 - Math.floor(elapsed / COUNT_MS));
