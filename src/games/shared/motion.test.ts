import { expect, it, vi } from 'vitest';
import { createMotion } from './motion';

function setup(reduced: boolean) {
  const tweens = { add: vi.fn<(config: object) => void>(), killTweensOf: vi.fn() };
  return { tweens, motion: createMotion(tweens, reduced), body: { x: 0, y: 0, alpha: 1 } };
}

it('con movimiento, la pieza se desplaza', () => {
  const { tweens, motion, body } = setup(false);
  motion.to(body, { x: 50 }, { ms: 300 });
  expect(body.x).toBe(0);
  expect(tweens.add).toHaveBeenCalledWith(expect.objectContaining({ x: 50, duration: 300 }));
});

it('con poco movimiento, aparece en su sitio con un fundido', () => {
  const { tweens, motion, body } = setup(true);
  motion.to(body, { x: 50, angle: { from: -6, to: 0 } }, { ms: 300 });
  expect(body).toMatchObject({ x: 50, angle: 0 });
  const [config] = tweens.add.mock.calls[0] ?? [];
  expect(config).toMatchObject({ alpha: 1 });
  expect(config).not.toHaveProperty('x');
});

it('con poco movimiento, lo que se va se apaga donde está y avisa', () => {
  const { tweens, motion, body } = setup(true);
  const done = vi.fn();
  motion.to(body, { y: 90, alpha: 0 }, { ms: 300, done });
  expect(body.y).toBe(0);
  expect(tweens.add).toHaveBeenCalledWith(expect.objectContaining({ alpha: 0, onComplete: done }));
});

it('con poco movimiento no hay vaivenes', () => {
  const { tweens, motion, body } = setup(true);
  motion.loop(body, { scale: 1.1 }, 600);
  expect(tweens.add).not.toHaveBeenCalled();
});

it('parar deja la pieza a la vista', () => {
  const { motion, body } = setup(true);
  body.alpha = 0.4;
  motion.stop(body);
  expect(body.alpha).toBe(1);
});
