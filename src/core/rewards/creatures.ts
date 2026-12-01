/** Criaturas con palabra propia, en el orden del álbum. */
// prettier-ignore
export const WORD_CREATURES = [
  'bear', 'cat', 'dog', 'fox', 'lion', 'tiger', 'horse', 'cow', 'giraffe', 'elephant', 'hippo', 'turtle',
  'snail', 'owl', 'penguin', 'bat', 'whale', 'dinosaur', 'dragon', 'fairy', 'sun', 'moon', 'star', 'cloud',
  'strawberry', 'apple',
] as const;

/** Salen de las palabras sin criatura propia y de las letras sueltas. */
export const GOBLINS = ['spark', 'fluff', 'bubble', 'scamp'] as const;

export const CREATURES = [...WORD_CREATURES, ...GOBLINS] as const;
export type CreatureId = (typeof CREATURES)[number];

/** Las que se tienen, sin repetir y en el orden del álbum. Lo que no exista se descarta. */
export const inAlbum = (ids: readonly unknown[]): CreatureId[] => CREATURES.filter((id) => ids.includes(id));
