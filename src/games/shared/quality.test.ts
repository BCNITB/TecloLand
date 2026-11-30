import { expect, it } from 'vitest';
import { createQuality } from './quality';

function run(delta: number, frames: number) {
  const quality = createQuality();
  const drops = Array.from({ length: frames }, () => quality.sample(delta)).filter(Boolean).length;
  return { level: quality.level, drops };
}

it('a 60 imágenes por segundo no baja', () => {
  expect(run(16.7, 300)).toEqual({ level: 'high', drops: 0 });
});

it('por debajo de 40 baja una sola vez', () => {
  expect(run(33, 300)).toEqual({ level: 'low', drops: 1 });
});

it('los parones no cuentan', () => {
  expect(run(1000, 300).level).toBe('high');
});
