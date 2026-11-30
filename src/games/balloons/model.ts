import type { SessionTarget } from '../../core/lessons';
import type { AgeLevel } from '../shared/difficulty';
import { WAIT_MS } from '../shared/layout';

/** Tamaño del dibujo de un globo, sin la cuerda. */
export const BALLOON = { width: 170, height: 200 } as const;
export const SHAPES = ['round', 'oval', 'heart', 'bear', 'star'] as const;
export type BalloonShape = (typeof SHAPES)[number];
/** El dorado tiene forma propia: no se distingue solo por el color. */
export const GOLD_SHAPE: BalloonShape = 'star';
const PLAIN = SHAPES.filter((shape) => shape !== GOLD_SHAPE);

/** Cada cuántos aciertos seguidos hay premio. */
export const STREAK = 5;
export const REST_Y = 150;
/** Los que esperan, entre el globo que toca y la mascota. */
const QUEUE = { from: 275, to: 630, y: 110 } as const;
const TARGET_X = 145;
const LETTER = 0.9;

const RISE_PX = 60;
const DRIFT_FROM = 0.88;
const DRIFT_PX = 320;
const ENTER_MS = 450;
const ENTER_PX = 320;
const BOB_MS = 3000;
const BOB_PX = 8;

export interface Slot {
  x: number;
  y: number;
  scale: number;
}

export interface Layout {
  /** El globo que toca y los que esperan, de izquierda a derecha. */
  slots: readonly Slot[];
  /** Escala de la letra dentro del globo. */
  letter: number;
}

/** Con objetos grandes caben menos globos en espera. */
export function layoutFor(age: AgeLevel, objectScale: number): Layout {
  const room = objectScale >= 1.5 ? 2 : objectScale > 1 ? 3 : 4;
  const waiting = age === '6-8' ? 2 : room;
  const target = LETTER + (objectScale - 1) * 0.6;
  const step = (QUEUE.to - QUEUE.from) / waiting;
  const scale = Math.min(0.55 * objectScale, (step * 0.95) / BALLOON.width);
  const queue = Array.from({ length: waiting }, (_, index) => ({
    x: QUEUE.from + step * (index + 0.5),
    y: QUEUE.y,
    scale,
  }));
  return {
    slots: [{ x: TARGET_X, y: REST_Y, scale: target }, ...queue],
    letter: (LETTER * objectScale) / target,
  };
}

/** Letras sueltas, o solo las que quedan de la palabra de ahora. */
export function balloonsFor(upcoming: readonly SessionTarget[]): readonly SessionTarget[] {
  const end = upcoming.findIndex(
    ({ kind, position }, index) =>
      index > 0 && position === 0 && (kind !== 'key' || upcoming[0]?.kind !== 'key'),
  );
  return end < 0 ? upcoming : upcoming.slice(0, end);
}

export function shapeOf(index: number, golden: boolean): BalloonShape {
  return golden ? GOLD_SHAPE : (PLAIN[index % PLAIN.length] ?? 'round');
}

/**
 * Dónde está un globo. `age`: lo que lleva en pantalla; `waited`: solo el que toca.
 * Entra por abajo, sube un poco y, si nadie lo explota, se va flotando por un lado.
 */
export function balloonAt(slot: Slot, clock: number, age: number, waited: number, phase: number) {
  const entering = (1 - Math.min(1, age / ENTER_MS)) ** 3 * ENTER_PX;
  const bob = Math.sin((clock / BOB_MS) * 2 * Math.PI + phase) * BOB_PX;
  const share = waited / WAIT_MS;
  const drift = Math.max(0, (share - DRIFT_FROM) / (1 - DRIFT_FROM)) ** 2 * DRIFT_PX;
  return { x: slot.x - drift, y: slot.y + entering + bob - Math.min(1, share / DRIFT_FROM) * RISE_PX };
}
