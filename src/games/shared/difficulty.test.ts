import { expect, it } from 'vitest';
import { createDifficulty, type AgeLevel } from './difficulty';

function play(age: AgeLevel, hits: number, ms: number, misses = 0) {
  const difficulty = createDifficulty(age);
  for (let index = 0; index < misses; index += 1) difficulty.miss();
  for (let index = 0; index < hits; index += 1) difficulty.hit(ms);
  return difficulty;
}

it('sube con aciertos y buen ritmo, sin pasar del máximo', () => {
  expect(play('6-8', 10, 1000).level).toBe(1);
  expect(play('6-8', 200, 1000).level).toBe(4);
  expect(play('6-8', 200, 1000).speed).toBeCloseTo(1.4);
});

it('quien va despacio se queda donde está', () => {
  expect(play('6-8', 50, 8000).level).toBe(0);
});

it('el mismo ritmo exige más a los mayores', () => {
  expect(play('6-8', 10, 2500).level).toBe(1);
  expect(play('9-12', 10, 2500).level).toBe(1); // el de partida
});

it('con muchos fallos baja, nunca de cero', () => {
  expect(play('9-12', 4, 1000, 6).level).toBe(0);
  expect(play('6-8', 4, 1000, 6).level).toBe(0);
});
