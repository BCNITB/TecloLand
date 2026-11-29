import { expect, it } from 'vitest';
import { WAIT_MS } from '../shared';
import { BASKET_Y, columnX, letterY } from './model';

it('dos letras seguidas no se tapan', () => {
  for (let index = 0; index < 60; index += 1) {
    expect(Math.abs(columnX(index) - columnX(index + 1))).toBeGreaterThan(150);
  }
});

it('la letra cae hasta la cesta y sin esperar no cae', () => {
  expect(letterY(0, WAIT_MS, false)).toBeGreaterThan(letterY(0, 0, false) + 100);
  expect(letterY(0, WAIT_MS, false)).toBeLessThan(BASKET_Y);
});

it('con poco movimiento está quieta', () => {
  for (const clock of [0, 400, 9000]) expect(letterY(clock, WAIT_MS / 2, true)).toBe(letterY(0, 0, true));
});
