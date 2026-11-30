import { expect, it } from 'vitest';
import { carFor, CARS, newCars, nextCar, ownedCars } from './cars';

it('siempre hay un coche, y con todas las estrellas están todos', () => {
  expect(ownedCars(0)).toEqual(['classic']);
  expect(nextCar(0)).toEqual({ id: 'stripes', missing: 3 });
  const all = CARS.at(-1)?.stars ?? 0;
  expect(ownedCars(all)).toHaveLength(CARS.length);
  expect(nextCar(all)).toBeNull();
});

it('un coche que aún no se tiene vuelve al primero', () => {
  expect(carFor('rocket', 10)).toBe('classic');
  expect(carFor('stripes', 3)).toBe('stripes');
});

it('dice qué coches son nuevos', () => {
  expect(newCars(1, 4)).toEqual(['stripes']);
  expect(newCars(3, 5)).toEqual([]);
});
