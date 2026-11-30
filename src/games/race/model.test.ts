import { describe, expect, it } from 'vitest';
import { boost, coast, COUNT_MS, createRace, finishX, leadFor, lightsAt, MAX_SPEED, rivalX } from './model';

type Age = Parameters<typeof createRace>[1];

/** Juega entera una carrera; `missEvery`: un fallo cada tantas teclas. */
function run(total: number, age: Age, missEvery = Infinity, ms = 0, misses = 1) {
  const race = createRace(total, age);
  const places: number[] = [];
  for (let key = 1; key <= total; key += 1) {
    if (key % missEvery === 0) for (let n = 0; n < misses; n += 1) race.miss();
    const before = race.rivals;
    race.hit(ms);
    race.rivals.forEach((rival, index) => expect(rival).toBeGreaterThanOrEqual(before[index] ?? 0));
    places.push(race.place);
  }
  return { race, places };
}

describe.each(['6-8', '9-12'] as const)('carrera %s', (age) => {
  it.each([20, 40, 80, 200])('con %i teclas y sin fallos se gana', (total) => {
    expect(run(total, age).race.place).toBe(1);
  });

  it.each([1, 5, 20, 60])('con %i teclas y muchos fallos se llega al podio', (total) => {
    expect(run(total, age, 1, 0, 6).race.place).toBeLessThanOrEqual(3);
  });

  it('con algún fallo se sigue en el podio y la carrera cambia de puestos', () => {
    const { race, places } = run(40, age, 8);
    expect(race.place).toBeLessThanOrEqual(2);
    expect(new Set(places).size).toBeGreaterThan(1);
  });
});

it('ir muy despacio con tiempo ayuda menos, pero no quita el podio', () => {
  const slow = run(40, '6-8', Infinity, 20_000).race.place;
  expect(slow).toBeGreaterThan(1);
  expect(slow).toBeLessThanOrEqual(3);
});

it('un fallo no hace retroceder y quita la racha y la marcha', () => {
  const race = createRace(20, '6-8');
  for (let key = 0; key < 6; key += 1) race.hit();
  expect([race.streak, race.gear]).toEqual([6, 3]);
  const { progress } = race;
  race.miss();
  expect(race.progress).toBe(progress);
  expect([race.streak, race.gear]).toEqual([0, 1]);
});

it('la velocidad sube con el acierto y la marcha, tiene tope y se pierde sola', () => {
  expect(boost(0, 5)).toBeGreaterThan(boost(0, 1));
  expect(boost(MAX_SPEED, 5)).toBe(MAX_SPEED);
  expect(coast(400, 400)).toBe(200);
});

it('los rivales no salen de la pantalla y esperan al niño', () => {
  expect(rivalX(1, 0)).toBeLessThanOrEqual(740);
  expect(rivalX(0, 1)).toBeGreaterThanOrEqual(60);
  expect(leadFor(1e9)).toBe(leadFor(10_000));
  expect(finishX(2)).toBeGreaterThan(finishX(1));
});

it('el semáforo cuenta tres, dos, uno y se pone verde', () => {
  expect([0, 1, 2, 3, 9].map((step) => lightsAt(step * COUNT_MS))).toEqual([3, 2, 1, 0, 0]);
});
