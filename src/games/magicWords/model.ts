import type { SessionTarget } from '../../core/lessons';
import type { CreatureId } from '../../core/rewards/creatures';
import { creatureFor } from '../../core/words/words';
import type { Locale } from '../../i18n';
import { WAIT_MS, WORLD } from '../shared/layout';

/** Letras que caben a la vez; lo más largo se reparte en tramos. */
const MAX_LETTERS = 8;
/** Letras sueltas con las que se hace un duende; si sobran menos de `MIN_GROUP`, van con el anterior. */
const GROUP = 5;
const MIN_GROUP = 3;
const RISE_PX = 190; // hasta salir entera por arriba
const REST_Y = 64;

/** Pasos con los que se construye cada criatura: el último abre los ojos. */
export const STEPS = 6;

export interface Spell {
  /** Índice de su primera tecla en la sesión. */
  start: number;
  letters: readonly string[];
  creature: CreatureId;
}

/** Reparte la sesión en hechizos: uno por palabra y, en las letras sueltas, uno cada pocas. */
export function planSpells(targets: readonly SessionTarget[], lang?: Locale): Spell[] {
  const spells: Spell[] = [];
  let at = 0;
  while (at < targets.length) {
    const size = sizeAt(targets, at);
    const letters = targets.slice(at, at + size).map(({ key }) => key);
    const turn = targets[at]?.kind === 'key' ? spells.length : 0;
    spells.push({ start: at, letters, creature: creatureFor(letters.join(''), lang, turn) });
    at += size;
  }
  return spells;
}

function sizeAt(targets: readonly SessionTarget[], at: number): number {
  const first = targets[at];
  if (!first) return 1;
  if (first.kind === 'key') {
    const rest = targets.slice(at);
    const end = rest.findIndex(({ exercise }) => exercise !== first.exercise);
    const left = end < 0 ? rest.length : end;
    return left < GROUP + MIN_GROUP ? left : GROUP;
  }
  // El espacio va con la palabra de antes.
  const chars = [...first.item];
  const space = chars.indexOf(' ', first.position);
  return (space < 0 ? chars.length : space + 1) - first.position;
}

const endOf = ({ start, letters }: Spell) => start + letters.length;

/** El hechizo que toca, o `undefined` al terminar. */
export const spellAt = (spells: readonly Spell[], index: number): Spell | undefined =>
  spells.find((spell) => index < endOf(spell));

/** Las criaturas ya terminadas, en orden. */
export const madeBy = (spells: readonly Spell[], index: number): CreatureId[] =>
  spells.filter((spell) => endOf(spell) <= index).map(({ creature }) => creature);

/** Pasos a la vista con `done` letras: con la primera ya hay algo; los ojos, solo con la última. */
export function stepsShown(done: number, total: number): number {
  if (done <= 0) return 0;
  if (done >= total) return STEPS;
  return Math.max(1, Math.floor((done / total) * STEPS));
}

/** Tramo de letras a la vista y la que toca dentro de él. */
export function lettersAt({ letters }: Pick<Spell, 'letters'>, done: number) {
  const at = done % MAX_LETTERS;
  const start = done - at;
  return { letters: letters.slice(start, start + MAX_LETTERS), at };
}

/** Centro y ancho de cada letra; crecen con los objetos hasta donde caben. */
export function tileX(index: number, count: number, objectScale = 1): { x: number; width: number } {
  const width = Math.min(104 * objectScale, (WORLD.width - 40) / count);
  return { x: WORLD.width / 2 + (index - (count - 1) / 2) * width, width };
}

/** Altura de la palabra: si se juega con tiempo, se va flotando. */
export function wordY(waited: number, reducedMotion: boolean): number {
  return reducedMotion ? REST_Y : REST_Y - (waited / WAIT_MS) * RISE_PX;
}
