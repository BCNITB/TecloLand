import { expect, it, vi } from 'vitest';
import { createPool } from './pool';

it('reutiliza lo devuelto y no pasa del límite', () => {
  const create = vi.fn(() => ({}));
  const pool = createPool(create, 2);
  const first = pool.take();
  pool.take();
  expect(pool.take()).toBeNull();
  if (first) pool.release(first);
  expect(pool.take()).toBe(first);
  expect(create).toHaveBeenCalledTimes(2);
});

it('devolver dos veces no duplica', () => {
  const pool = createPool(() => ({}), 3);
  const item = pool.take() ?? {};
  pool.release(item);
  pool.release(item);
  expect(pool.take()).not.toBe(pool.take());
});

it('al bajar el límite no se toman más', () => {
  const pool = createPool(() => ({}), 3);
  pool.take();
  pool.setLimit(1);
  expect(pool.take()).toBeNull();
});
