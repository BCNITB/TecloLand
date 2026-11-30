import { afterEach, expect, it, vi } from 'vitest';
import { watchLocale } from '../ui/theme/applyLocale';
import { format } from './format';
import { DEFAULT_LOCALE, LOCALES, parseLocale, setLocale, subscribeLocale, t, tn } from './index';

// Que los cuatro archivos tengan las mismas claves lo comprueba `npm run i18n`.

afterEach(() => setLocale(DEFAULT_LOCALE));

it('devuelve el texto en el idioma elegido', () => {
  const texts = LOCALES.map((locale) => {
    setLocale(locale);
    return t('lessons.title');
  });
  expect(texts).toEqual(['Leccións', 'Lecciones', 'Lliçons', 'Ikasgaiak']);
});

it('pone las variables y deja a la vista las que faltan', () => {
  expect(t('lesson.count', { done: 3, total: 10 })).toBe('3 de 10');
  expect(format('{a} y {b}', { a: 0 })).toBe('0 y {b}');
});

it('elige la forma plural', () => {
  for (const locale of LOCALES) {
    setLocale(locale);
    expect(tn('lesson.perMinute', 1)).toBe(t('lesson.perMinute.one', { count: 1 }));
    for (const count of [0, 2, 1_000_000]) {
      expect(tn('lesson.perMinute', count)).toBe(t('lesson.perMinute.other', { count }));
    }
  }
});

it('avisa solo si el idioma cambia', () => {
  const listener = vi.fn();
  const unsubscribe = subscribeLocale(listener);
  setLocale(DEFAULT_LOCALE);
  expect(listener).not.toHaveBeenCalled();
  setLocale('eu');
  expect(listener).toHaveBeenCalledExactlyOnceWith('eu');
  unsubscribe();
});

it('un idioma no válido pasa a castellano', () => {
  expect(parseLocale('ca')).toBe('ca');
  expect([parseLocale('fr'), parseLocale(null)]).toEqual(['es', 'es']);
});

it('el documento lleva el idioma', () => {
  const root = document.createElement('html');
  const stop = watchLocale(root);
  expect(root.lang).toBe(DEFAULT_LOCALE);
  setLocale('ca');
  expect(root.lang).toBe('ca');
  stop();
});
