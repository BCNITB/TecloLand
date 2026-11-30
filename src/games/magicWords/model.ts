import type { SessionTarget } from '../../core/lessons';
import { WAIT_MS, WORLD } from '../shared/layout';

/** Letras que caben a la vez; lo más largo se reparte en tramos. */
const MAX_LETTERS = 8;
const REST_Y = 190;
const RISE_PX = 300; // hasta salir entera por arriba

export interface Spell {
  letters: readonly string[];
  /** Letra que toca; las anteriores ya están encendidas. */
  at: number;
}

/** Palabra en juego. En los ejercicios de teclas, cada tecla es su propia palabra. */
export function spellOf({
  kind,
  key,
  item,
  position,
}: Pick<SessionTarget, 'kind' | 'key' | 'item' | 'position'>): Spell {
  if (kind === 'key') return { letters: [key], at: 0 };
  const at = position % MAX_LETTERS;
  const start = position - at;
  return { letters: [...item].slice(start, start + MAX_LETTERS), at };
}

/** Centro y ancho de cada letra. */
export function tileX(index: number, count: number): { x: number; width: number } {
  const width = Math.min(110, (WORLD.width - 40) / count);
  return { x: WORLD.width / 2 + (index - (count - 1) / 2) * width, width };
}

/** Altura de la palabra: si se juega con tiempo, se va flotando. */
export function wordY(waited: number, reducedMotion: boolean): number {
  return reducedMotion ? REST_Y : REST_Y - (waited / WAIT_MS) * RISE_PX;
}
