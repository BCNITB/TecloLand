import { expect, it } from 'vitest';
import data from '../../data/words/es.json';
import { LESSONS } from '../lessons/catalog';
import { CREATURES, GOBLINS, WORD_CREATURES } from '../rewards/creatures';
import { creatureFor, ownCreature, plainWord } from './words';

const lessonWords = new Set(
  LESSONS.flatMap(({ exercises }) => exercises)
    .filter(({ kind }) => kind !== 'key')
    .flatMap(({ items }) => items.flatMap((item) => item.split(' ').map(plainWord))),
);

it('hay al menos 20 palabras con criatura propia, sin repetir', () => {
  const words = data.words.map(({ word }) => plainWord(word));
  expect(new Set(words).size).toBe(words.length);
  expect(new Set(words.map(ownCreature)).size).toBeGreaterThanOrEqual(20);
  expect(new Set(CREATURES).size).toBe(CREATURES.length);
});

it.each(data.words)('$word sale en alguna lección y su criatura existe', ({ word, creature }) => {
  expect(lessonWords).toContain(plainWord(word));
  expect(ownCreature(word)).toBe(creature);
});

it('todas las criaturas se pueden conseguir', () => {
  const made = [...lessonWords].map((word) => creatureFor(word));
  expect(made).toEqual(expect.arrayContaining([...WORD_CREATURES, ...GOBLINS]));
});

it('no importan las mayúsculas ni los signos, y el resto son duendes', () => {
  expect(creatureFor('¡Gato!')).toBe('cat');
  expect(GOBLINS).toContain(creatureFor('salsa'));
  expect(creatureFor('salsa')).toBe(creatureFor('salsa'));
  expect(creatureFor('f')).not.toBe(creatureFor('f', 1));
});
