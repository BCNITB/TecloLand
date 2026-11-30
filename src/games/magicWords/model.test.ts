import { expect, it } from 'vitest';
import { WAIT_MS, WORLD } from '../shared/layout';
import { spellOf, tileX, wordY } from './model';

it('la palabra se enciende letra a letra', () => {
  const spell = spellOf({ kind: 'word', key: 'l', item: 'sala', position: 2 });
  expect(spell).toEqual({ letters: ['s', 'a', 'l', 'a'], at: 2 });
});

it('una tecla suelta es su propia palabra, también si tiene nombre', () => {
  const spell = spellOf({ kind: 'key', key: 'Enter', item: 'Enter', position: 0 });
  expect(spell).toEqual({ letters: ['Enter'], at: 0 });
});

it('una frase larga se reparte en tramos', () => {
  const spell = spellOf({ kind: 'phrase', key: 'i', item: 'la sala lila', position: 9 });
  expect(spell).toEqual({ letters: ['l', 'i', 'l', 'a'], at: 1 });
});

it.each([1, 4, 8])('%i letras caben sin solaparse', (count) => {
  for (let index = 0; index < count; index += 1) {
    const { x, width } = tileX(index, count);
    expect(x - width / 2).toBeGreaterThanOrEqual(0);
    expect(x + width / 2).toBeLessThanOrEqual(WORLD.width);
    if (index > 0) expect(x - tileX(index - 1, count).x).toBeCloseTo(width);
  }
});

it('la palabra solo se va si hay movimiento', () => {
  expect(wordY(WAIT_MS, false)).toBeLessThan(-100);
  expect(wordY(WAIT_MS, true)).toBe(wordY(0, true));
});
