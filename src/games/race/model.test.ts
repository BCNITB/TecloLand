import { expect, it } from 'vitest';
import { FINISH_X, friendAdvance, START_X, trackX } from './model';

it.each([1, 22, 60])('con %i teclas, cada acierto avanza y el último llega a la meta', (total) => {
  let before = trackX(0);
  expect(before).toBe(START_X);
  for (let hits = 1; hits <= total; hits += 1) {
    expect(trackX(hits / total)).toBeGreaterThan(before);
    before = trackX(hits / total);
  }
  expect(before).toBe(FINISH_X);
});

it('la tortuga va despacio y se queda en la meta', () => {
  expect(friendAdvance(0, 22)).toBe(0);
  expect(friendAdvance(22 * 4000, 22)).toBe(0.5);
  expect(friendAdvance(1e9, 22)).toBe(1);
});
