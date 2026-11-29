import { expect, it } from 'vitest';
import es from './es.json';
import { t } from './index';

it('devuelve el texto de una clave', () => {
  expect(t('app.name')).toBe('TecloLand');
});

it('no hay textos vacíos', () => {
  expect(Object.entries(es).filter(([, text]) => text.trim() === '')).toEqual([]);
});
