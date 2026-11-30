import type { Settings } from '../../core/settings';
import type { AgeLevel } from '../shared/difficulty';
import { WAIT_MS } from '../shared/layout';

export type CatchTheme = Settings['catchTheme'];

/** Diámetro de lo que cae, sin escala. */
export const DROP = 150;
/** Cada cuántos aciertos seguidos llueven estrellas. */
export const STREAK = 5;
export const REST_Y = 105;
/** Boca de la cesta. */
export const BASKET_Y = 262;
const QUEUE_Y = 56;
const BOTTOM_Y = 165;
const LETTER = 0.9;

/** Cuatro calles: cuatro letras seguidas nunca comparten ninguna. */
const LANES = [90, 370, 230, 510] as const;

const ENTER_MS = 380;
const ENTER_PX = 150;
const FADE_FROM = 0.9;
const BOB_MS = 3000;
const BOB_PX = 5;
const STAGES = 3;

export interface Slot {
  y: number;
  scale: number;
}

export function laneX(index: number): number {
  return LANES[index % LANES.length] ?? LANES[0];
}

/** Cuántas letras esperan arriba: más con más edad y cuando va bien. */
export function waitingFor(age: AgeLevel, level: number): number {
  return (age === '6-8' ? 1 : 2) + (level >= 2 ? 1 : 0);
}

/** La que toca, abajo y grande; las demás, arriba. `letter`: escala del rótulo dentro. */
export function layoutFor(objectScale: number) {
  const scale = LETTER + (objectScale - 1) * 0.4;
  const target: Slot = { y: REST_Y, scale };
  const queue: Slot = { y: QUEUE_Y, scale: Math.min(0.55 * objectScale, 0.6) };
  return { target, queue, letter: (LETTER * objectScale) / scale };
}

/**
 * Altura, escala y transparencia. `from`: dónde estaba; `age`: lo que lleva yendo a su sitio.
 * Con tiempo (`waited`) baja despacio, se desvanece y vuelve a entrar por arriba.
 */
export function dropAt(slot: Slot, from: Slot, clock: number, age: number, waited: number, phase: number) {
  const share = 1 - (1 - Math.min(1, age / ENTER_MS)) ** 3;
  const bob = Math.sin((clock / BOB_MS) * 2 * Math.PI + phase) * BOB_PX;
  const fallen = waited / WAIT_MS;
  return {
    y: from.y + (slot.y - from.y) * share + bob + fallen * (BOTTOM_Y - REST_Y),
    scale: from.scale + (slot.scale - from.scale) * share,
    alpha: 1 - Math.max(0, (fallen - FADE_FROM) / (1 - FADE_FROM)),
  };
}

/** Por encima de la pantalla. */
export function above({ scale }: Slot): Slot {
  return { y: -ENTER_PX, scale };
}

/** El ayudante crece dos veces por partida: de 0 a 2. */
export function helperStage(done: number, total: number): number {
  return total === 0 ? 0 : Math.min(STAGES - 1, Math.floor((done / total) * STAGES));
}
