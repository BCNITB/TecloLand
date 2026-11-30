import { expect, it } from 'vitest';
import { elapse, labelSize, WAIT_MS } from './layout';

it('una pieza que se va vuelve a empezar', () => {
  expect(elapse(0, 16)).toEqual({ waited: 16, expired: false });
  expect(elapse(WAIT_MS - 10, 16)).toEqual({ waited: 0, expired: true });
});

it('el rótulo largo se encoge', () => {
  expect(labelSize('f')).toBe(96);
  expect(labelSize('espacio')).toBeLessThan(40);
});
