import { describe, expect, it } from 'vitest';
import { LOCALES, setLocale, type Locale } from '../../i18n';
import { lessonsFor } from '../lessons/catalog';
import { CREATURES, GOBLINS, WORD_CREATURES } from '../rewards/creatures';
import { creatureFor, ownCreature, plainWord, WORDS } from './words';

const wordsIn = (locale: Locale) =>
  new Set(
    lessonsFor(locale)
      .filter(({ lang }) => lang === locale)
      .flatMap(({ exercises }) => exercises)
      .filter(({ kind }) => kind !== 'key')
      .flatMap(({ items }) => items.flatMap((item) => item.split(' ').map(plainWord))),
  );

describe.each(LOCALES)('%s', (locale) => {
  const { words } = WORDS[locale];
  const lessonWords = wordsIn(locale);

  it('hay al menos 20 palabras con criatura propia, sin repetir', () => {
    const plain = words.map(({ word }) => plainWord(word));
    expect(new Set(plain).size).toBe(plain.length);
    expect(new Set(plain.map((word) => ownCreature(word, locale))).size).toBeGreaterThanOrEqual(20);
    expect(new Set(CREATURES).size).toBe(CREATURES.length);
  });

  it.each(words)('$word sale en alguna lección y su criatura existe', ({ word, creature }) => {
    expect(lessonWords).toContain(plainWord(word));
    expect(ownCreature(word, locale)).toBe(creature);
  });

  it('todas las criaturas se pueden conseguir', () => {
    const made = [...lessonWords].map((word) => creatureFor(word, locale));
    expect(made).toEqual(expect.arrayContaining([...WORD_CREATURES, ...GOBLINS]));
  });
});

it('no importan las mayúsculas ni los signos, y el resto son duendes', () => {
  expect(creatureFor('¡Gato!', 'es')).toBe('cat');
  expect(GOBLINS).toContain(creatureFor('salsa', 'es'));
  expect(creatureFor('salsa', 'es')).toBe(creatureFor('salsa', 'es'));
  expect(creatureFor('f', 'es')).not.toBe(creatureFor('f', 'es', 1));
});

it('en las lecciones añadidas, sin idioma, también vale el castellano', () => {
  setLocale('eu');
  expect(ownCreature('gato')).toBe('cat');
  setLocale('es');
});
