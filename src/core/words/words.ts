import ca from '../../data/words/ca.json';
import es from '../../data/words/es.json';
import eu from '../../data/words/eu.json';
import gl from '../../data/words/gl.json';
import { DEFAULT_LOCALE, getLocale, type Locale } from '../../i18n';
import { CREATURES, GOBLINS, type CreatureId } from '../rewards/creatures';

interface WordData {
  words: readonly { word: string; creature: string }[];
}

/** Vocabulario de las lecciones; los datos van en el paquete y un test los comprueba. */
export const WORDS: Readonly<Record<Locale, WordData>> = { gl, es, ca, eu };

/** Sin mayúsculas ni signos: «¿Gato?» y «gato» son la misma palabra. */
export const plainWord = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

function creatureMap({ words }: WordData): ReadonlyMap<string, CreatureId> {
  return new Map(
    words.flatMap(({ word, creature }) => {
      const id = CREATURES.find((known) => known === creature);
      return id ? [[plainWord(word), id] as const] : [];
    }),
  );
}

const CREATURE_OF = {
  gl: creatureMap(gl),
  es: creatureMap(es),
  ca: creatureMap(ca),
  eu: creatureMap(eu),
} satisfies Record<Locale, unknown>;

/** Sin idioma conocido (lecciones añadidas), el de la interfaz y, si no, castellano. */
export function ownCreature(word: string, lang?: Locale): CreatureId | undefined {
  const plain = plainWord(word);
  if (lang) return CREATURE_OF[lang].get(plain);
  return CREATURE_OF[getLocale()].get(plain) ?? CREATURE_OF[DEFAULT_LOCALE].get(plain);
}

/** La misma palabra da siempre la misma criatura; sin una propia, un duende. `turn` los alterna. */
export function creatureFor(word: string, lang?: Locale, turn = 0): CreatureId {
  const sum = [...plainWord(word)].reduce((total, char) => total + (char.codePointAt(0) ?? 0), turn);
  return ownCreature(word, lang) ?? GOBLINS[sum % GOBLINS.length] ?? GOBLINS[0];
}
