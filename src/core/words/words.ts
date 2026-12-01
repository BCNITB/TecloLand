import data from '../../data/words/es.json';
import { CREATURES, GOBLINS, type CreatureId } from '../rewards/creatures';

/** Sin mayúsculas ni signos: «¿Gato?» y «gato» son la misma palabra. */
export const plainWord = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

/** Vocabulario de las lecciones; los datos van en el paquete y un test los comprueba. */
const CREATURE_OF = new Map(
  data.words.flatMap(({ word, creature }) => {
    const id = CREATURES.find((known) => known === creature);
    return id ? [[plainWord(word), id] as const] : [];
  }),
);

export const ownCreature = (word: string): CreatureId | undefined => CREATURE_OF.get(plainWord(word));

/** La misma palabra da siempre la misma criatura; sin una propia, un duende. `turn` los alterna. */
export function creatureFor(word: string, turn = 0): CreatureId {
  const sum = [...plainWord(word)].reduce((total, char) => total + (char.codePointAt(0) ?? 0), turn);
  return ownCreature(word) ?? GOBLINS[sum % GOBLINS.length] ?? GOBLINS[0];
}
