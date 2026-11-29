import { describe, expect, it } from 'vitest';
import { WAIT_MS } from '../shared';
import { balloonY, REST_Y, SLOTS } from './model';

describe('globos', () => {
  it('con poco movimiento todos están quietos', () => {
    for (const clock of [0, 400, 9000]) expect(balloonY(0, clock, WAIT_MS / 2, true)).toBe(REST_Y);
  });

  it('solo sube el globo que toca y sale entero', () => {
    expect(balloonY(0, 0, WAIT_MS, false)).toBeLessThan(-150);
    expect(balloonY(1, 0, WAIT_MS, false)).toBe(balloonY(1, 0, 0, false));
  });

  it('los huecos no se solapan', () => {
    SLOTS.slice(1).forEach((slot, index) => {
      const before = SLOTS[index] ?? slot;
      expect(slot.x - before.x).toBeGreaterThan(85 * (slot.scale + before.scale));
    });
  });
});
